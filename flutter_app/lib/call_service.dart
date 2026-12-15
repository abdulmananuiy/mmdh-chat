import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:flutter_foreground_task/flutter_foreground_task.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';

/// Background call/message notification service.
/// WebView login se uid + Firebase token milta hai, foreground service
/// har 4 second RTDB poll karke incoming call par full-screen ring
/// notification aur naye message par notification dikhati hai —
/// app band ho ya doosri app (TikTok waghera) chal rahi ho.
final FlutterLocalNotificationsPlugin localNotifications =
    FlutterLocalNotificationsPlugin();

Future<void> initCallNotifications(
    void Function(NotificationResponse) onResponse) async {
  if (kIsWeb || !(Platform.isAndroid || Platform.isIOS)) return;
  const android = AndroidInitializationSettings('@mipmap/ic_launcher');
  const ios = DarwinInitializationSettings();
  await localNotifications.initialize(
    const InitializationSettings(android: android, iOS: ios),
    onDidReceiveNotificationResponse: onResponse,
  );
  final androidPlugin = localNotifications.resolvePlatformSpecificImplementation<
      AndroidFlutterLocalNotificationsPlugin>();
  await androidPlugin?.requestNotificationsPermission();
  await androidPlugin?.requestFullScreenIntentPermission();
}

void initForegroundTask() {
  FlutterForegroundTask.init(
    androidNotificationOptions: AndroidNotificationOptions(
      channelId: 'mmdh_call_service',
      channelName: 'MMDH Chat call service',
      channelDescription: 'Incoming call aur message notification ke liye',
      channelImportance: NotificationChannelImportance.LOW,
      priority: NotificationPriority.LOW,
    ),
    iosNotificationOptions: const IOSNotificationOptions(
      showNotification: true,
      playSound: false,
    ),
    foregroundTaskOptions: ForegroundTaskOptions(
      eventAction: ForegroundTaskEventAction.repeat(4000),
      autoRunOnBoot: true,
      autoRunOnMyPackageReplaced: true,
      allowWakeLock: true,
      allowWifiLock: true,
    ),
  );
}

Future<void> startCallService(Map<String, dynamic> auth) async {
  if (kIsWeb || !(Platform.isAndroid || Platform.isIOS)) return;
  await FlutterForegroundTask.saveData(key: 'uid', value: auth['uid'] ?? '');
  await FlutterForegroundTask.saveData(
      key: 'idToken', value: auth['idToken'] ?? '');
  await FlutterForegroundTask.saveData(
      key: 'refreshToken', value: auth['refreshToken'] ?? '');
  await FlutterForegroundTask.saveData(key: 'apiKey', value: auth['apiKey'] ?? '');
  await FlutterForegroundTask.saveData(key: 'dbUrl', value: auth['dbUrl'] ?? '');
  if (await FlutterForegroundTask.isRunningService) return;
  await FlutterForegroundTask.startService(
    serviceId: 256,
    notificationTitle: 'MMDH Chat',
    notificationText: 'Call aur message notification on hai',
    callback: startCallTaskCallback,
  );
}

@pragma('vm:entry-point')
void startCallTaskCallback() {
  FlutterForegroundTask.setTaskHandler(CallTaskHandler());
}

class CallTaskHandler extends TaskHandler {
  final Set<String> _notifiedCalls = {};
  final Map<String, int> _lastMsgTime = {};
  bool _busy = false;

  @override
  Future<void> onStart(DateTime timestamp, TaskStarter starter) async {
    const android = AndroidInitializationSettings('@mipmap/ic_launcher');
    await localNotifications.initialize(
        const InitializationSettings(android: android));
  }

  @override
  void onRepeatEvent(DateTime timestamp) {
    if (_busy) return;
    _busy = true;
    _poll().whenComplete(() => _busy = false);
  }

  @override
  Future<void> onDestroy(DateTime timestamp) async {}

  Future<String?> _get(String url) async {
    final client = HttpClient();
    client.connectionTimeout = const Duration(seconds: 8);
    try {
      final req = await client.getUrl(Uri.parse(url));
      final res = await req.close();
      final body = await res.transform(utf8.decoder).join();
      return res.statusCode == 200 ? body : null;
    } catch (_) {
      return null;
    } finally {
      client.close(force: true);
    }
  }

  Future<String?> _refreshToken() async {
    final apiKey = await FlutterForegroundTask.getData<String>(key: 'apiKey');
    final refresh =
        await FlutterForegroundTask.getData<String>(key: 'refreshToken');
    if (apiKey == null || refresh == null || refresh.isEmpty) return null;
    final client = HttpClient();
    try {
      final req = await client.postUrl(Uri.parse(
          'https://securetoken.googleapis.com/v1/token?key=$apiKey'));
      req.headers.contentType =
          ContentType('application', 'x-www-form-urlencoded');
      req.write('grant_type=refresh_token&refresh_token=$refresh');
      final res = await req.close();
      final body = await res.transform(utf8.decoder).join();
      if (res.statusCode != 200) return null;
      final data = jsonDecode(body) as Map<String, dynamic>;
      final token = data['id_token'] as String?;
      if (token != null) {
        await FlutterForegroundTask.saveData(key: 'idToken', value: token);
        final newRefresh = data['refresh_token'] as String?;
        if (newRefresh != null) {
          await FlutterForegroundTask.saveData(
              key: 'refreshToken', value: newRefresh);
        }
      }
      return token;
    } catch (_) {
      return null;
    } finally {
      client.close(force: true);
    }
  }

  Future<void> _poll() async {
    final uid = await FlutterForegroundTask.getData<String>(key: 'uid');
    final dbUrl = await FlutterForegroundTask.getData<String>(key: 'dbUrl');
    var token = await FlutterForegroundTask.getData<String>(key: 'idToken');
    if (uid == null || uid.isEmpty || dbUrl == null || token == null) return;

    var body = await _get('$dbUrl/userChats/$uid.json?auth=$token');
    if (body == null) {
      token = await _refreshToken();
      if (token == null) return;
      body = await _get('$dbUrl/userChats/$uid.json?auth=$token');
      if (body == null || body == 'null') return;
    }
    Map<String, dynamic> chats;
    try {
      chats = (jsonDecode(body) as Map).cast<String, dynamic>();
    } catch (_) {
      return;
    }

    for (final entry in chats.entries) {
      final chatId = entry.key;
      final chat = (entry.value as Map?)?.cast<String, dynamic>() ?? {};

      // --- Naya message notification ---
      final lastTime = (chat['lastTime'] as num?)?.toInt() ?? 0;
      final unread = (chat['unread'] as num?)?.toInt() ?? 0;
      final prev = _lastMsgTime[chatId];
      if (prev != null && lastTime > prev && unread > 0) {
        await _showMessage(chat);
      }
      if (prev == null || lastTime > prev) _lastMsgTime[chatId] = lastTime;

      // --- Incoming call check ---
      final callBody = await _get('$dbUrl/chats/$chatId/call.json?auth=$token');
      if (callBody == null || callBody == 'null') continue;
      Map<String, dynamic> calls;
      try {
        calls = (jsonDecode(callBody) as Map).cast<String, dynamic>();
      } catch (_) {
        continue;
      }
      for (final c in calls.entries) {
        final d = (c.value as Map?)?.cast<String, dynamic>() ?? {};
        if (d['from'] == uid || d['state'] != 'ringing') continue;
        final created = (d['createdAt'] as num?)?.toInt() ?? 0;
        if (DateTime.now().millisecondsSinceEpoch - created > 50000) continue;
        if (_notifiedCalls.contains(c.key)) continue;
        _notifiedCalls.add(c.key);
        await _showCall(c.key, chatId, d);
      }
    }
    if (_notifiedCalls.length > 50) _notifiedCalls.clear();
  }

  Future<void> _showCall(
      String callId, String chatId, Map<String, dynamic> d) async {
    final isVideo = d['type'] == 'video';
    final name = (d['fromName'] ?? 'MMDH Chat').toString();
    final details = NotificationDetails(
      android: AndroidNotificationDetails(
        'mmdh_incoming_call',
        'Incoming calls',
        channelDescription: 'MMDH Chat incoming call ring',
        importance: Importance.max,
        priority: Priority.high,
        category: AndroidNotificationCategory.call,
        fullScreenIntent: true,
        ongoing: true,
        autoCancel: false,
        playSound: true,
        enableVibration: true,
        timeoutAfter: 45000,
        actions: const [
          AndroidNotificationAction('accept', 'Accept',
              showsUserInterface: true, cancelNotification: true),
          AndroidNotificationAction('reject', 'Reject',
              showsUserInterface: true, cancelNotification: true),
        ],
      ),
      iOS: const DarwinNotificationDetails(
        presentAlert: true,
        presentSound: true,
        interruptionLevel: InterruptionLevel.timeSensitive,
      ),
    );
    await localNotifications.show(
      callId.hashCode & 0x7fffffff,
      name,
      isVideo ? '🎥 Video call aa rahi hai...' : '📞 Voice call aa rahi hai...',
      details,
      payload: 'call:$chatId:$callId',
    );
  }

  Future<void> _showMessage(Map<String, dynamic> chat) async {
    final name = (chat['peerName'] ?? 'MMDH Chat').toString();
    final text = (chat['lastMessage'] ?? 'Naya message').toString();
    const details = NotificationDetails(
      android: AndroidNotificationDetails(
        'mmdh_messages',
        'Messages',
        channelDescription: 'MMDH Chat naye messages',
        importance: Importance.high,
        priority: Priority.high,
        playSound: true,
      ),
      iOS: DarwinNotificationDetails(presentAlert: true, presentSound: true),
    );
    await localNotifications.show(
      name.hashCode & 0x7fffffff,
      name,
      text,
      details,
      payload: 'message',
    );
  }
}

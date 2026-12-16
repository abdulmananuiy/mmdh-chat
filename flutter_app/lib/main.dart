import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_inappwebview/flutter_inappwebview.dart';
import 'package:permission_handler/permission_handler.dart';

import 'call_service.dart';

/// MMDH Chat (Flutter) — AUTO-UPDATE: app LIVE website load karti hai
/// (https://abdulmananuiy.github.io/mmdh-chat/), is liye har web upgrade
/// app mein khud aa jata hai, naya APK nahi lagana parta.
/// Offline: Service Worker cached shell + IndexedDB chats se app khulti hai.
/// Local asset sirf pehli dafa / remote bilkul na khule to fallback hai.
void main() {
  WidgetsFlutterBinding.ensureInitialized();
  initForegroundTask();
  SystemChrome.setSystemUIOverlayStyle(const SystemUiOverlayStyle(
    statusBarColor: Color(0xFF075E54),
    statusBarIconBrightness: Brightness.light,
  ));
  runApp(const MmdhChatApp());
}

class MmdhChatApp extends StatelessWidget {
  const MmdhChatApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'MMDH Chat',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF075E54)),
        scaffoldBackgroundColor: const Color(0xFF0B141A),
      ),
      home: const ChatWebViewPage(),
    );
  }
}

class ChatWebViewPage extends StatefulWidget {
  const ChatWebViewPage({super.key});

  @override
  State<ChatWebViewPage> createState() => _ChatWebViewPageState();
}

class _ChatWebViewPageState extends State<ChatWebViewPage> {
  InAppWebViewController? _controller;
  bool _loading = true;
  bool _usedFallback = false;

  @override
  void initState() {
    super.initState();
    _requestPermissions();
    initCallNotifications(_onNotificationResponse);
  }

  void _onNotificationResponse(dynamic response) {
    // Accept/Reject: app khulegi, web ko action batao — web call
    // answer/reject kar degi jab incoming call show hogi.
    final payload = (response.payload ?? '').toString();
    final action = (response.actionId ?? '').toString();
    if (!payload.startsWith('call:')) return;
    final callId = payload.split(':').last;
    final what = action == 'reject' ? 'reject' : 'accept';
    _controller?.evaluateJavascript(
        source:
            "localStorage.setItem('mmdh-call-action', '$callId:$what');");
  }

  Future<void> _requestPermissions() async {
    // Call / voice / video record aur photo-video picker ke liye.
    // Mana karne par bhi app chalti hai, sirf wo feature nahi chalega.
    try {
      await [
        Permission.camera,
        Permission.microphone,
        Permission.notification,
        Permission.photos,
        Permission.videos,
      ].request();
    } catch (_) {
      // Desktop (Windows/Linux) par kuch permissions nahi hotin — app phir bhi chalegi.
    }
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, result) async {
        if (didPop) return;
        final controller = _controller;
        if (controller != null && await controller.canGoBack()) {
          await controller.goBack();
        } else {
          await SystemNavigator.pop();
        }
      },
      child: Scaffold(
        body: SafeArea(
          child: Stack(
            children: [
              InAppWebView(
                // AUTO-UPDATE: live website — har upgrade khud aa jayega.
                initialUrlRequest: URLRequest(
                    url: WebUri('https://abdulmananuiy.github.io/mmdh-chat/')),
                initialSettings: InAppWebViewSettings(
                  javaScriptEnabled: true,
                  userAgent: "MMDHChatApp/3.5.1",
                  domStorageEnabled: true,
                  databaseEnabled: true,
                  mediaPlaybackRequiresUserGesture: false,
                  allowsInlineMediaPlayback: true,
                  useHybridComposition: true,
                  supportZoom: false,
                  transparentBackground: false,
                  // Firebase Auth + offline cache localStorage mein rehta hai,
                  // is liye cache clear kabhi nahi karna.
                  clearCache: false,
                  cacheEnabled: true,
                  javaScriptCanOpenWindowsAutomatically: true,
                ),
                onReceivedError: (controller, request, error) async {
                  // Remote bilkul na khule (pehli dafa offline) to local fallback.
                  if (request.isForMainFrame == true && !_usedFallback) {
                    _usedFallback = true;
                    await controller.loadFile(
                        assetFilePath: 'assets/www/index.html');
                  }
                },
                onWebViewCreated: (controller) {
                  _controller = controller;
                  controller.addJavaScriptHandler(
                    handlerName: 'mmdhAuth',
                    callback: (args) async {
                      if (args.isNotEmpty && args.first is Map) {
                        await startCallService(
                            Map<String, dynamic>.from(args.first as Map));
                      }
                      return true;
                    },
                  );
                },
                onLoadStop: (controller, url) {
                  if (mounted) setState(() => _loading = false);
                },
                // getUserMedia (call, voice, video record) ki permission
                onPermissionRequest: (controller, request) async {
                  await _requestPermissions();
                  return PermissionResponse(
                    resources: request.resources,
                    action: PermissionResponseAction.GRANT,
                  );
                },
                // Photo/video/document picker plugin khud handle karta hai.
                onConsoleMessage: (controller, message) {
                  debugPrint('MMDH web: ${message.message}');
                },
              ),
              if (_loading)
                Container(
                  color: const Color(0xFF0B141A),
                  alignment: Alignment.center,
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Image.asset('assets/www/icon-192.png',
                          width: 96, height: 96),
                      const SizedBox(height: 16),
                      const Text('MMDH Chat',
                          style: TextStyle(
                              color: Colors.white,
                              fontSize: 24,
                              fontWeight: FontWeight.bold)),
                      const SizedBox(height: 20),
                      const CircularProgressIndicator(
                          color: Color(0xFF25D366)),
                    ],
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}

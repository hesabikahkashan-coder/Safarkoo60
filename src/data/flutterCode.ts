import { CodeFile } from "./laravelCode";

export const flutterFiles: CodeFile[] = [
  {
    name: "main.dart",
    path: "lib/main.dart",
    language: "dart",
    description: "SafarKo entry point, configuring state providers, theme colors (#00C853, #0D47A1), and RTL localization delegates.",
    code: `import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:provider/provider.dart';
import 'providers/auth_provider.dart';
import 'providers/booking_provider.dart';
import 'screens/splash_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => AuthProvider()),
        ChangeNotifierProvider(create: (_) => BookingProvider()),
      ],
      child: const SafarKoApp(),
    ),
  );
}

class SafarKoApp extends StatelessWidget {
  const SafarKoApp({super.key});

  @override
  Widget build(BuildContext context) {
    // Standard reactive state trackers for application-wide language change
    final authProvider = Provider.of<AuthProvider>(context);
    
    return MaterialApp(
      title: 'SafarKo',
      debugShowCheckedModeBanner: false,
      
      // Theme matching SafarKo criteria (Primary: #00C853 Green, Secondary: #0D47A1 Blue)
      theme: ThemeData(
        useMaterial3: true,
        primaryColor: const Color(0xFF00C853),
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF00C853),
          primary: const Color(0xFF00C853),
          secondary: const Color(0xFF0D47A1),
          background: Colors.white,
        ),
        fontFamily: authProvider.currentLanguage == 'en' ? 'Inter' : 'Amiri', // Amiri / Vazirmatn for Persian/Pashto
      ),
      
      // Setup localization delegates including RTL layout automation
      locale: Locale(authProvider.currentLanguage),
      supportedLocales: const [
        Locale('dr', 'AF'), // Dari (Farsi)
        Locale('ps', 'AF'), // Pashto
        Locale('en', 'US'), // English
      ],
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      
      home: const SplashScreen(),
    );
  }
}`
  },
  {
    name: "Language Selection Screen",
    path: "lib/screens/language_selection.dart",
    language: "dart",
    description: "RTL-friendly language selector for Dari, Pashto, and English with custom-styled flags and local language greetings.",
    code: `import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/auth_provider.dart';
import 'login_screen.dart';

class LanguageSelectionScreen extends StatelessWidget {
  const LanguageSelectionScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final authProvider = Provider.of<AuthProvider>(context, listen: false);

    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 36.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              const SizedBox(height: 48),
              // Logo placeholder icon
              Container(
                width: 100,
                height: 100,
                decoration: BoxDecoration(
                  color: const Color(0xFF00C853),
                  borderRadius: BorderRadius.circular(24),
                  boxShadow: [
                    BoxShadow(
                      color: const Color(0xFF00C853).withOpacity(0.3),
                      blurRadius: 15,
                      offset: const Offset(0, 8),
                    )
                  ],
                ),
                child: const Icon(Icons.two_wheeler, size: 64, color: Colors.white),
              ),
              const SizedBox(height: 24),
              const Text(
                'SafarKo • سفرکو',
                style: TextStyle(
                  fontSize: 28,
                  fontWeight: FontWeight.bold,
                  color: Color(0xFF0D47A1), // Secondary Blue
                ),
              ),
              const SizedBox(height: 12),
              const Text(
                'Motorcycle Transportation Inside Kabul\\nٹرانسپورٹ خدمات کابل کې',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 14, color: Colors.grey),
              ),
              const Spacer(),
              const Text(
                'Select Language / ژبه وټاکئ / انتخاب زبان',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.black87),
              ),
              const SizedBox(height: 20),
              
              // 1. DARI (Persian) SELECTION
              _buildLanguageCard(
                context,
                title: 'دری (Dari / Farsi)',
                subtitle: 'سفر به راحتی و امنیت در کابل',
                flag: '🇦🇫',
                code: 'dr',
                isSelected: authProvider.currentLanguage == 'dr',
                onTap: () {
                  authProvider.setLanguage('dr');
                  _navigateToLogin(context);
                },
              ),
              const SizedBox(height: 12),

              // 2. PASHTO SELECTION
              _buildLanguageCard(
                context,
                title: 'پښتو (Pashto)',
                subtitle: 'په کابل کې په خوندیتوب سره سفر وکړئ',
                flag: '🇦🇫',
                code: 'ps',
                isSelected: authProvider.currentLanguage == 'ps',
                onTap: () {
                  authProvider.setLanguage('ps');
                  _navigateToLogin(context);
                },
              ),
              const SizedBox(height: 12),

              // 3. ENGLISH SELECTION
              _buildLanguageCard(
                context,
                title: 'English (US)',
                subtitle: 'Ride with convenience in Kabul City',
                flag: '🇺🇸',
                code: 'en',
                isSelected: authProvider.currentLanguage == 'en',
                onTap: () {
                  authProvider.setLanguage('en');
                  _navigateToLogin(context);
                },
              ),
              const SizedBox(height: 48),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildLanguageCard(
    BuildContext context, {
    required String title,
    required String subtitle,
    required String flag,
    required String code,
    required bool isSelected,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 250),
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: isSelected ? const Color(0xFF00C853).withOpacity(0.06) : Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(
            color: isSelected ? const Color(0xFF00C853) : Colors.grey.shade200,
            width: isSelected ? 2.0 : 1.0,
          ),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.02),
              blurRadius: 8,
              offset: const Offset(0, 4),
            )
          ],
        ),
        child: Row(
          children: [
            Text(flag, style: const TextStyle(fontSize: 32)),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                  ),
                  Text(
                    subtitle,
                    style: TextStyle(color: Colors.grey.shade500, fontSize: 12),
                  ),
                ],
              ),
            ),
            if (isSelected)
              const Icon(Icons.check_circle, color: Color(0xFF00C853))
            else
              Icon(Icons.arrow_forward_ios, size: 16, color: Colors.grey.shade300),
          ],
        ),
      ),
    );
  }

  void _navigateToLogin(BuildContext context) {
    Navigator.of(context).pushReplacement(
      MaterialPageRoute(builder: (_) => const LoginScreen()),
    );
  }
}`
  },
  {
    name: "Login & OTP Screen",
    path: "lib/screens/login_screen.dart",
    language: "dart",
    description: "Passenger register authentication screen providing mobile keyboard integration, phone format regex, and SMS OTP counting.",
    code: `import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/auth_provider.dart';
import 'otp_screen.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _phoneController = TextEditingController();
  final _formKey = GlobalKey<FormState>();
  bool _isLoading = false;

  @override
  void dispose() {
    _phoneController.dispose();
    super.override();
  }

  void _submitPhone() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() => _isLoading = true);
    
    final authProvider = Provider.of<AuthProvider>(context, listen: false);
    // Standard format for Afghan carriers: e.g., +93 79 912 3456
    final fullNumber = "+93\${_phoneController.text.trim()}";
    
    final success = await authProvider.requestOtp(fullNumber);
    setState(() => _isLoading = false);

    if (success) {
      if (!mounted) return;
      Navigator.of(context).push(
        MaterialPageRoute(
          builder: (_) => OtpScreen(phoneNumber: fullNumber),
        ),
      );
    } else {
      _showSnackbar('اتصال ناکام شد. لطفاً شبکه مبایل خود را بررسی کنید.');
    }
  }

  void _showSnackbar(String text) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(text)));
  }

  @override
  Widget build(BuildContext context) {
    final language = Provider.of<AuthProvider>(context).currentLanguage;
    final isRtl = language != 'en';

    // Simple reactive localizations matching Dari, Pashto, English
    final String titleText = isRtl ? 'شماره موبایل خود را وارد کنید' : 'Enter your mobile number';
    final String descriptionText = isRtl 
        ? 'کد تایید ۴ رقمی از طریق پیامک ارسال خواهد شد.' 
        : 'A 4-digit verification code will be sent via SMS';
    final String labelText = isRtl ? 'رقم موبایل (بدون صفر)' : 'Phone Number (without 0)';
    final String buttonText = isRtl ? 'دریافت کد فعال سازی' : 'Request OTP';

    return Scaffold(
      appBar: AppBar(elevation: 0, backgroundColor: Colors.transparent),
      body: SingleChildScrollView(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const SizedBox(height: 24),
                Text(
                  titleText,
                  style: const TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: Colors.black87),
                  textAlign: isRtl ? TextAlign.right : TextAlign.left,
                ),
                const SizedBox(height: 8),
                Text(
                  descriptionText,
                  style: const TextStyle(fontSize: 14, color: Colors.grey),
                  textAlign: isRtl ? TextAlign.right : TextAlign.left,
                ),
                const SizedBox(height: 36),
                
                // Phone Input Field with RTL alignment support
                Directionality(
                  textDirection: TextDirection.ltr, // Keep international phone code LTR
                  child: TextFormField(
                    controller: _phoneController,
                    keyboardType: TextInputType.phone,
                    style: const TextStyle(fontSize: 18, letterSpacing: 2.0, fontWeight: FontWeight.w600),
                    decoration: InputDecoration(
                      hintText: '799123456',
                      prefixText: '+93 ',
                      prefixStyle: const TextStyle(fontSize: 18, color: Colors.black87, fontWeight: FontWeight.bold),
                      border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
                      focusedBorder: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(16),
                        borderSide: const BorderSide(color: Color(0xFF00C853), width: 2.0),
                      ),
                      contentPadding: const EdgeInsets.all(18),
                    ),
                    validator: (val) {
                      if (val == null || val.isEmpty) return 'Please supply your mobile number';
                      if (val.length != 9) return 'Enter a valid 9-digit mobile number';
                      if (!RegExp(r'^7[0-9]{8}$').hasMatch(val)) return 'Invalid Afghan prefix (7X-XXXXXXX)';
                      return null;
                    },
                  ),
                ),
                const SizedBox(height: 30),
                
                // Submit Action Button
                ElevatedButton(
                  onPressed: _isLoading ? null : _submitPhone,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF00C853),
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                    elevation: 2,
                  ),
                  child: _isLoading 
                      ? const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                      : Text(buttonText, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}`
  },
  {
    name: "Home Booking Panel Screen",
    path: "lib/screens/home_screen.dart",
    language: "dart",
    description: "Standard Google Maps booking display containing custom marker configurations, landmark lists for pick/drop, and price cards representing fares.",
    code: `import 'package:flutter/material.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import 'package:provider/provider.dart';
import '../providers/auth_provider.dart';
import '../providers/booking_provider.dart';
import 'live_tracking_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  GoogleMapController? _mapController;
  final LatLng _kabulCenter = const LatLng(34.5355, 69.1725);
  final Set<Marker> _markers = {};

  final List<Map<String, dynamic>> _kabulLandmarks = [
    {'name': 'Shahr-e Naw Park (پارک شهرنو)', 'coords': const LatLng(34.5362, 69.1762)},
    {'name': 'Darul Aman Palace (قصر دارالامان)', 'coords': const LatLng(34.4655, 69.1179)},
    {'name': 'Karta-e Parwan (کارته پروان)', 'coords': const LatLng(34.5452, 69.1458)},
    {'name': 'Wazir Akbar Khan (وزیر اکبرخان)', 'coords': const LatLng(34.5435, 69.1925)},
    {'name': 'Kabul Airport (میدان هوایی کابل)', 'coords': const LatLng(34.5645, 69.2155)},
  ];

  @override
  Widget build(BuildContext context) {
    final booking = Provider.of<BookingProvider>(context);
    final isRtl = Provider.of<AuthProvider>(context).currentLanguage != 'en';

    return Scaffold(
      drawer: _buildDrawer(context),
      body: Stack(
        children: [
          // 1. DYNAMIC WATERMARK GOOGLE MAPS LAYER
          GoogleMap(
            initialCameraPosition: CameraPosition(target: _kabulCenter, zoom: 13.0),
            myLocationEnabled: true,
            zoomControlsEnabled: false,
            mapToolbarEnabled: false,
            markers: _markers,
            onMapCreated: (controller) => _mapController = controller,
          ),
          
          // 2. DRAWER TOGGLE HAMBURGER BUTTON
          Positioned(
            top: 48,
            left: isRtl ? null : 16,
            right: isRtl ? 16 : null,
            child: Builder(
              builder: (context) => CircleAvatar(
                backgroundColor: Colors.white,
                radius: 24,
                child: IconButton(
                  icon: const Icon(Icons.menu, color: Colors.black87),
                  onPressed: () => Scaffold.of(context).openDrawer(),
                ),
              ),
            ),
          ),
          
          // 3. BOOKING BOTTOM INTERACTIVE PANEL
          Positioned(
            left: 0,
            right: 0,
            bottom: 0,
            child: Container(
              padding: const EdgeInsets.all(20),
              decoration: const BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.only(topLeft: Radius.circular(24), topRight: Radius.circular(24)),
                boxShadow: [BoxShadow(color: Colors.black12, blurRadius: 15, spreadRadius: 2)],
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(width: 40, height: 4, decoration: BoxDecoration(color: Colors.grey.shade300, borderRadius: BorderRadius.circular(2))),
                  const SizedBox(height: 16),
                  
                  // Pickup & Destination Selectors triggering sheets
                  _buildAddressTile(
                    title: booking.pickupAddress ?? (isRtl ? 'انتخاب محل سوار شدن' : 'Select Pickup Location'),
                    icon: Icons.my_location,
                    color: const Color(0xFF00C853),
                    onTap: () => _showLocationSelector(context, isPickup: true),
                  ),
                  const SizedBox(height: 12),
                  _buildAddressTile(
                    title: booking.dropAddress ?? (isRtl ? 'انتخاب مقصد (کجا می‌روید؟)' : 'Select Destination'),
                    icon: Icons.location_on,
                    color: const Color(0xFF0D47A1),
                    onTap: () => _showLocationSelector(context, isPickup: false),
                  ),
                  
                  if (booking.pickupAddress != null && booking.dropAddress != null) ...[
                    const Divider(height: 24),
                    // Fare Calculation & Bike Details
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Row(
                          children: [
                            const Icon(Icons.two_wheeler, color: Color(0xFF00C853), size: 36),
                            const SizedBox(width: 12),
                            Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(isRtl ? 'سفرکو موترسایکل' : 'SafarKo Motorcycle', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                                Text(isRtl ? 'سریع‌ترین راه در ترافیک کابل' : 'Fastest in Kabul Traffic', style: const TextStyle(color: Colors.grey, fontSize: 12)),
                              ],
                            ),
                          ],
                        ),
                        Text(
                          '\${booking.fare} AFN',
                          style: const TextStyle(fontWeight: FontWeight.black, fontSize: 22, color: Color(0xFF0D47A1)),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    ElevatedButton(
                      onPressed: () => _requestRide(context),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF00C853),
                        foregroundColor: Colors.white,
                        minimumSize: const Size.fromHeight(54),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                      ),
                      child: Text(isRtl ? 'درخواست آنی راننده' : 'Request Motor Rider Now', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                    ),
                  ]
                ],
              ),
            ),
          )
        ],
      ),
    );
  }

  Widget _buildAddressTile({required String title, required IconData icon, required Color color, required VoidCallback onTap}) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(12),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        decoration: BoxDecoration(border: Border.all(color: Colors.grey.shade200), borderRadius: BorderRadius.circular(12)),
        child: Row(
          children: [
            Icon(icon, color: color),
            const SizedBox(width: 16),
            Expanded(child: Text(title, style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w500), overflow: TextOverflow.ellipsis)),
            const Icon(Icons.keyboard_arrow_down, color: Colors.grey, size: 20),
          ],
        ),
      ),
    );
  }

  void _showLocationSelector(BuildContext context, {required bool isPickup}) async {
    final booking = Provider.of<BookingProvider>(context, listen: false);
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.only(topLeft: Radius.circular(20), topRight: Radius.circular(20))),
      builder: (context) {
        return ListView.builder(
          itemCount: _kabulLandmarks.length,
          itemBuilder: (context, idx) {
            final landmark = _kabulLandmarks[idx];
            return ListTile(
              leading: const Icon(Icons.place, color: Colors.grey),
              title: Text(landmark['name']),
              onTap: () {
                if (isPickup) {
                  booking.setPickup(landmark['name'], landmark['coords']);
                  _updateMapMarker('pickup', landmark['coords'], Colors.green);
                } else {
                  booking.setDrop(landmark['name'], landmark['coords']);
                  _updateMapMarker('drop', landmark['coords'], Colors.red);
                }
                Navigator.pop(context);
              },
            );
          },
        );
      },
    );
  }

  void _updateMapMarker(String markerId, LatLng coords, Color hue) {
    setState(() {
      _markers.removeWhere((m) => m.markerId.value == markerId);
      _markers.add(Marker(
        markerId: MarkerId(markerId),
        position: coords,
        icon: BitmapDescriptor.defaultMarkerWithHue(markerId == 'pickup' ? BitmapDescriptor.hueGreen : BitmapDescriptor.hueRed),
      ));
    });
    _mapController?.animateCamera(CameraUpdate.newLatLngZoom(coords, 14.0));
  }

  void _requestRide(BuildContext context) {
    Navigator.push(context, MaterialPageRoute(builder: (_) => const LiveTrackingScreen()));
  }

  Widget _buildDrawer(BuildContext context) {
    return Drawer(
      child: ListView(
        padding: EdgeInsets.zero,
        children: const [
          UserAccountsDrawerHeader(
            decoration: BoxDecoration(color: Color(0xFF0D47A1)),
            accountName: Text('Ahmad Rahimi', style: TextStyle(fontWeight: FontWeight.bold)),
            accountEmail: Text('+93 79 976 5432'),
            currentAccountPicture: CircleAvatar(backgroundColor: Colors.white, child: Icon(Icons.person, color: Color(0xFF0D47A1))),
          ),
          ListTile(leading: Icon(Icons.history), title: Text('Trip History')),
          ListTile(leading: Icon(Icons.account_balance_wallet), title: Text('Wallet: 450 AFN')),
          ListTile(leading: Icon(Icons.security), title: Text('Emergency SOS Contacts')),
          ListTile(leading: Icon(Icons.settings), title: Text('Settings')),
        ],
      ),
    );
  }
}`
  }
];

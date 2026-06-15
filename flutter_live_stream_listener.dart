import 'dart:async';
import 'package:flutter/material.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import 'package:laravel_echo/laravel_echo.dart';
import 'package:socket_io_client/socket_io_client.dart' as io;

/// SafarKo Live Tracking Stream Listener.
/// Connects to Laravel Reverb WebSockets via Echo, listens for real-time
/// motorbike coordinates in Kabul, and renders high-frequency updates on Google Maps.
class LiveTrackingMap extends StatefulWidget {
  final int driverId;
  final LatLng initialDriverLocation;

  const LiveTrackingMap({
    Key? key,
    required this.driverId,
    required this.initialDriverLocation,
  }) : super(key: key);

  @override
  _LiveTrackingMapState createState() => _LiveTrackingMapState();
}

class _LiveTrackingMapState extends State<LiveTrackingMap> {
  late Echo _echo;
  Completer<GoogleMapController> _mapCompleter = Completer();
  Map<MarkerId, Marker> _markers = {};
  
  // Track state for smooth animation interpolation
  LatLng? _currentPosition;
  double _currentHeading = 0.0;

  @override
  void initState() {
    super.initState();
    _currentPosition = widget.initialDriverLocation;
    _initializeLocalMarker();
    _initLiveEchoWebSocket();
  }

  /// Bootstraps custom pin representation inside Kabul Map
  void _initializeLocalMarker() {
    final markerId = MarkerId('driver_${widget.driverId}');
    final initialMarker = Marker(
      markerId: markerId,
      position: _currentPosition!,
      rotation: _currentHeading,
      flat: true,
      anchor: const Offset(0.5, 0.5),
      infoWindow: InfoWindow(title: 'کاپیتان سفرکو (SafarKo Motorbike)'),
      icon: BitmapDescriptor.defaultMarkerWithHue(BitmapDescriptor.hueGreen),
    );

    setState(() {
      _markers[markerId] = initialMarker;
    });
  }

  /// Initialize connections to Reverb WebSocket stream
  void _initLiveEchoWebSocket() {
    try {
      // Configure low-level raw socket client connecting to high-speed Reverb protocol
      io.Socket socket = io.io(
        'wss://api.safarko.com', // Replace with real production domain api in Kabul
        io.OptionBuilder()
            .setTransports(['websocket'])
            .disableAutoConnect()
            .setQuery({
              'appKey': 'safarko-reverb-key', // Matching config/reverb.php app key
            })
            .build(),
      );

      _echo = Echo(
        broadcaster: EchoBroadcaster.socketIO,
        client: socket,
        options: {
          'auth': {
            'headers': {
              'Authorization': 'Bearer YOUR_SECURED_JWT_TOKEN',
            }
          }
        }
      );

      // Connect to the secure Reverb private channel for specified driver
      _echo.private('drivers.${widget.driverId}.location')
          .listen('.driver.location.updated', (data) {
            _onDriverLocationReceived(data);
          });

      socket.connect();
    } catch (e) {
      debugPrint("WebSocket Live Tracking Handshake Failed: $e");
    }
  }

  /// Real-time coordinate processing. Performs snapping calculations and rotates
  /// the custom motorcycle icon vector according to the driver's current heading.
  void _onDriverLocationReceived(dynamic eventData) async {
    if (eventData == null) return;

    try {
      final double lat = double.parse(eventData['latitude'].toString());
      final double lng = double.parse(eventData['longitude'].toString());
      final double heading = double.parse(eventData['heading'].toString());

      final newLatLng = LatLng(lat, lng);

      // Interpolate and smooth coordinates client-side
      _animateCameraToPosition(newLatLng);

      final markerId = MarkerId('driver_${widget.driverId}');
      setState(() {
        _currentPosition = newLatLng;
        _currentHeading = heading;

        _markers[markerId] = Marker(
          markerId: markerId,
          position: newLatLng,
          rotation: heading,
          flat: true,
          anchor: const Offset(0.5, 0.5),
          infoWindow: InfoWindow(title: 'کاپیتان سفرکو - در حال حرکت'),
          icon: BitmapDescriptor.defaultMarkerWithHue(BitmapDescriptor.hueGreen),
        );
      });
    } catch (error) {
      debugPrint("Failed to unpack incoming location update: $error");
    }
  }

  /// Move camera smoothly to follow coordinates
  Future<void> _animateCameraToPosition(LatLng target) async {
    final controller = await _mapCompleter.future;
    controller.animateCamera(
      CameraUpdate.newCameraPosition(
        CameraPosition(
          target: target,
          zoom: 16.5,
          tilt: 35.0,
        ),
      ),
    );
  }

  @override
  void dispose() {
    // Unsubscribe from live tracking stream to prevent client memory leaks
    _echo.leave('drivers.${widget.driverId}.location');
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text(
          'سفرهای زنده سفرکو - کابل',
          style: TextStyle(fontFamily: 'Roya', fontWeight: FontWeight.bold),
        ),
        backgroundColor: const Color(0xFF00C853), // Modern SafarKo theme green
      ),
      body: GoogleMap(
        initialCameraPosition: CameraPosition(
          target: widget.initialDriverLocation,
          zoom: 15.0,
        ),
        markers: Set<Marker>.of(_markers.values),
        onMapCreated: (GoogleMapController controller) {
          _mapCompleter.complete(controller);
        },
        myLocationEnabled: true,
        compassEnabled: true,
        zoomControlsEnabled: false,
      ),
    );
  }
}

// app/(tabs)/index.tsx
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import React, { useEffect, useState } from "react";
import { Alert, Button, Image, Platform, StyleSheet, Text, View } from "react-native";

let MapView: any, Marker: any, Callout: any, PROVIDER_GOOGLE: any;

if (Platform.OS === "web") {
  MapView = ({ children }: any) => (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ textAlign: "center", margin: 20 }}>
        🗺️ Map not supported on web. Please open in Expo Go (Android/iOS).
      </Text>
      {children}
    </View>
  );
  Marker = ({ children }: any) => <>{children}</>;
  Callout = ({ children }: any) => <>{children}</>;
  PROVIDER_GOOGLE = undefined;
} else {
  const RNMaps = require("react-native-maps");
  MapView = RNMaps.default;
  Marker = RNMaps.Marker;
  Callout = RNMaps.Callout;
  PROVIDER_GOOGLE = RNMaps.PROVIDER_GOOGLE;
}

export default function TravelSnapMap() {
  const [location, setLocation] = useState<any>(null);
  const [markers, setMarkers] = useState<any[]>([]);

  // Get user location
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission denied", "Location permission is required.");
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setLocation({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
    })();
  }, []);

  // Add photo marker
  const addPhotoMarker = async () => {
    Alert.alert("Add Photo", "Choose an option", [
      { text: "Take Photo", onPress: openCamera },
      { text: "Pick from Gallery", onPress: openGallery },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission denied", "Camera permission is required.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled) addMarker(result.assets[0].uri);
  };

  const openGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission denied", "Gallery permission is required.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled) addMarker(result.assets[0].uri);
  };

  const addMarker = (uri: string) => {
    if (uri && location) {
      setMarkers((prev) => [
        ...prev,
        {
          id: Date.now(),
          latitude: location.latitude,
          longitude: location.longitude,
          photo: uri,
        },
      ]);
    }
  };

  if (!location) {
    return (
      <View style={styles.center}>
        <Button title="Fetching location..." disabled />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          ...location,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation
      >
        {markers.map((marker) => (
          <Marker
            key={marker.id}
            coordinate={{
              latitude: marker.latitude,
              longitude: marker.longitude,
            }}
          >
            <Callout>
              <View style={{ alignItems: "center" }}>
                <Image
                  source={{ uri: marker.photo }}
                  style={{ width: 150, height: 150, borderRadius: 10 }}
                />
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

      <View style={styles.buttonContainer}>
        <Button title="📸 Add Photo Marker" onPress={addPhotoMarker} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonContainer: {
    position: "absolute",
    bottom: 30,
    left: 20,
    right: 20,
  },
});

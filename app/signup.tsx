import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as DocumentPicker from "expo-document-picker";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { signupUser } from './utils/api';

export default function Signup() {
  const navigation = useNavigation<any>();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [roleOpen, setRoleOpen] = useState(false);
  const [roleValue, setRoleValue] = useState("consumer");
  const [roleItems, setRoleItems] = useState([
    { label: "Consumer", value: "consumer" },
    { label: "Business Owner", value: "business_owner" },
  ]);

  const [businessPermit, setBusinessPermit] = useState<any>(null);
  const [mayorsPermit, setMayorsPermit] = useState<any>(null);

  // ✅ Email validation
  const isValidEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  // ✅ Password checklist validation
  const passwordChecks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };

  // ✅ Pick business permit
  const pickBusinessPermit = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        copyToCacheDirectory: true,
      });

      if (!result.canceled) setBusinessPermit(result.assets[0]);
    } catch (error) {
      Alert.alert("Error", "Failed to pick business permit.");
    }
  };

  // ✅ Pick mayor’s permit
  const pickMayorsPermit = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        copyToCacheDirectory: true,
      });

      if (!result.canceled) setMayorsPermit(result.assets[0]);
    } catch (error) {
      Alert.alert("Error", "Failed to pick mayor’s permit.");
    }
  };

  const handleSignup = async () => {
  if (!email || !username || !password || !confirmPassword) {
    Alert.alert("Error", "Please fill in all fields.");
    return;
  }

  if (!isValidEmail(email)) {
    Alert.alert("Invalid Email", "Please enter a valid email address.");
    return;
  }

  if (
    !(
      passwordChecks.length &&
      passwordChecks.uppercase &&
      passwordChecks.lowercase &&
      passwordChecks.number &&
      passwordChecks.special
    )
  ) {
    Alert.alert(
      "Weak Password",
      "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character."
    );
    return;
  }

  if (password !== confirmPassword) {
    Alert.alert("Error", "Passwords do not match.");
    return;
  }

  if (roleValue === "business_owner" && (!businessPermit || !mayorsPermit)) {
    Alert.alert("Missing Documents", "Please upload both permits.");
    return;
  }

  setIsLoading(true);
  const formData = new FormData();

  formData.append("email", email);
  formData.append("username", username);
  formData.append("password", password);
  formData.append("role", roleValue);

  if (roleValue === "business_owner") {
    formData.append("business_permit", {
      uri: businessPermit.uri,
      type: businessPermit.mimeType || "application/pdf",
      name: businessPermit.name || "business_permit.pdf",
    } as any);

    formData.append("mayors_permit", {
      uri: mayorsPermit.uri,
      type: mayorsPermit.mimeType || "application/pdf",
      name: mayorsPermit.name || "mayors_permit.pdf",
    } as any);
  }

  try {
    const result = await signupUser({
      email,
      username,
      password,
      role: roleValue,
      business_permit: roleValue === "business_owner" ? businessPermit : undefined,
      mayors_permit: roleValue === "business_owner" ? mayorsPermit : undefined,
    });
    setIsLoading(false);

    if (result.success) {
      if (roleValue === "business_owner") {
        Alert.alert(
          "Success",
          "Signup successful! Please check your email for approval verification."
        );
      } else {
        Alert.alert("Success", "Signup successful! You can now log in.");
      }

      navigation.replace("Tabs");
      // navigation.replace("Tabs", { name });
    } else {
      Alert.alert("Error", result.message || "Signup failed.");
    }
  } catch (error) {
  setIsLoading(false);
  const err = error as any;
  console.log('Signup error (Laravel):', err, err?.response?.data);
  Alert.alert("Error", "Could not connect to the server.");
  }
};

  return (
    <KeyboardAwareScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Create an Account</Text>

      <DropDownPicker
        open={roleOpen}
        value={roleValue}
        items={roleItems}
        setOpen={setRoleOpen}
        setValue={setRoleValue}
        setItems={setRoleItems}
        style={styles.dropdown}
        placeholder="Select Role"
        dropDownContainerStyle={{ borderColor: "#ccc" }}
        listMode="SCROLLVIEW"
      />

      {/* Username input field */}
      <TextInput
        placeholder="Username"
        placeholderTextColor="#888"
        style={styles.input}
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />

      <TextInput
        placeholder="Email"
        placeholderTextColor="#888"
        style={styles.input}
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <View style={styles.passwordContainer}>
        <TextInput
          placeholder="Password"
          placeholderTextColor="#888"
          style={styles.passwordInput}
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
        />
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
          <Ionicons
            name={showPassword ? "eye-outline" : "eye-off-outline"}
            size={22}
            color="#008000"
          />
        </TouchableOpacity>
      </View>

      {/* ✅ Password Checklist */}
      <View style={styles.checklist}>
        <Text style={passwordChecks.length ? styles.valid : styles.invalid}>
          • At least 8 characters
        </Text>
        <Text style={passwordChecks.uppercase ? styles.valid : styles.invalid}>
          • One uppercase letter
        </Text>
        <Text style={passwordChecks.lowercase ? styles.valid : styles.invalid}>
          • One lowercase letter
        </Text>
        <Text style={passwordChecks.number ? styles.valid : styles.invalid}>
          • One number
        </Text>
        <Text style={passwordChecks.special ? styles.valid : styles.invalid}>
          • One special character
        </Text>
      </View>

      <View style={styles.passwordContainer}>
        <TextInput
          placeholder="Confirm Password"
          placeholderTextColor="#888"
          style={styles.passwordInput}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry={!showConfirm}
        />
        <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}>
          <Ionicons
            name={showConfirm ? "eye-outline" : "eye-off-outline"}
            size={22}
            color="#008000"
          />
        </TouchableOpacity>
      </View>

      {roleValue === "business_owner" && (
        <View style={{ width: "100%" }}>
          <TouchableOpacity style={styles.textUpload} onPress={pickBusinessPermit}>
            <Ionicons name="document-attach-outline" size={18} color="#008000" />
            <Text style={styles.textUploadLabel}>
              {businessPermit ? businessPermit.name : "Upload Business Permit"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.textUpload} onPress={pickMayorsPermit}>
            <Ionicons name="document-attach-outline" size={18} color="#008000" />
            <Text style={styles.textUploadLabel}>
              {mayorsPermit ? mayorsPermit.name : "Upload Mayor's Permit"}
            </Text>
          </TouchableOpacity>

          <Text style={styles.noteText}>
            * Admin will review your uploaded permits for verification.{"\n"}*
            Please check your email for approval verification.
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={styles.button}
        onPress={handleSignup}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Sign Up</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.link}>Already have an account? Log in</Text>
      </TouchableOpacity>
    </KeyboardAwareScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  header: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 25,
    color: "#004225",
  },
  dropdown: {
    width: "100%",
    borderColor: "#ccc",
    marginBottom: 12,
  },
  input: {
    width: "100%",
    height: 48,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    marginVertical: 6,
    color: "#000",
  },
  passwordContainer: {
    width: "100%",
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 12,
    marginVertical: 6,
    justifyContent: "space-between",
  },
  passwordInput: {
    flex: 1,
    fontSize: 14,
    color: "#000",
  },
  checklist: {
    width: "100%",
    marginTop: 4,
    marginBottom: 4,
  },
  valid: {
    fontSize: 12,
    color: "#008000",
  },
  invalid: {
    fontSize: 12,
    color: "#a00",
  },
  textUpload: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 8,
  },
  textUploadLabel: {
    color: "#008000",
    marginLeft: 6,
    textDecorationLine: "underline",
    fontWeight: "500",
  },
  noteText: {
    fontSize: 12,
    color: "#555",
    marginTop: 6,
    marginBottom: 10,
  },
  button: {
    backgroundColor: "#008000",
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 8,
    marginTop: 15,
    width: "100%",
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  link: {
    color: "#008000",
    marginTop: 15,
  },
});

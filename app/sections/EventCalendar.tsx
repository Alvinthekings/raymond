import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
// Registration API
import { API_CONFIG, BASE_URL } from '../utils/api';

import { Calendar } from 'react-native-calendars';
import { getEventsForCalendar } from '../utils/api';



export default function EventCalendar() {
  const navigation = useNavigation();
  const { date } = useLocalSearchParams();

  // All hooks must be inside the component
  const [showRegForm, setShowRegForm] = useState(false);
  const [regEvent, setRegEvent] = useState<any>(null);
  type FormType = {
    email: string;
    complete_name: string;
    invited_by: string;
    sex: string;
    age: string;
    social_classification: string;
    is_ofw: string; // 'yes' or 'no'
    residence: string;
    business_name: string;
    business_address: string;
    position: string;
    position_other: string;
    contact_number: string;
    ecommerce: string[];
    ecommerce_other: string;
    question: string;
  };
  const [form, setForm] = useState<FormType>({
    email: '',
    complete_name: '',
    invited_by: '',
    sex: '',
    age: '',
    social_classification: '',
    is_ofw: '',
    residence: '',
    business_name: '',
    business_address: '',
    position: '',
    position_other: '',
    contact_number: '',
    ecommerce: [],
    ecommerce_other: '',
    question: '',
  });
  const [formErrors, setFormErrors] = useState<{[key: string]: string[]}>({});
  const [formLoading, setFormLoading] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [eventsByDate, setEventsByDate] = useState<{ [key: string]: any[] }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalEvents, setModalEvents] = useState<any[]>([]);


  useEffect(() => {
    if (date && typeof date === 'string') {
      setSelectedDate(date);
    } else {
      setSelectedDate(today);
    }
  }, [date]);

  useEffect(() => {
    setLoading(true);
    getEventsForCalendar()
      .then(res => {
        if (res.success) {
          setEventsByDate(res.events);
        } else {
          setError(res.message || 'Failed to fetch events');
        }
        setLoading(false);
      })
      .catch(() => {
        setError('Network error');
        setLoading(false);
      });
  }, []);


  const handleDayPress = (day: any) => {
    setSelectedDate(day.dateString);
    const safeEventsByDate = eventsByDate || {};
    const eventsForDate = Array.isArray(safeEventsByDate[day.dateString]) ? safeEventsByDate[day.dateString] : [];
    if (Array.isArray(eventsForDate) && eventsForDate.length > 0) {
      setModalEvents(eventsForDate);
      setModalVisible(true);
    } else {
      setModalEvents([]);
    }
  };


  // Mark dates with events
  const markedDates: { [key: string]: any } = {
    [today]: {
      selected: true,
      selectedColor: '#2ecc71',
    },
  };

  if (selectedDate && selectedDate !== today) {
    markedDates[selectedDate] = {
      selected: true,
      selectedColor: 'white',
      customStyles: {
        container: {
          borderColor: '#2ecc71',
          borderWidth: 2,
          borderRadius: 16,
        },
        text: {
          color: '#2ecc71',
        },
      },
    };
  }

  Object.keys(eventsByDate).forEach((eventDate) => {
    markedDates[eventDate] = {
      selected: true,
      selectedColor: '#3498db',
    };
  });

  return (
    <View style={styles.container}>
      {/* 🔝 Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.title}>Event Calendar</Text>
      </View>

      {/* 🔹 Legend */}
      <View style={styles.legendContainer}>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#3498db' }]} />
          <Text style={styles.legendText}>Event</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: '#2ecc71' }]} />
          <Text style={styles.legendText}>Today</Text>
        </View>
      </View>

      {/* 📅 Calendar */}
      <Calendar
        current={selectedDate || today}
        onDayPress={handleDayPress}
        markedDates={markedDates}
        markingType="custom"
        theme={{
          arrowColor: '#004225',
          todayTextColor: '#004225',
          monthTextColor: '#004225',
          textSectionTitleColor: '#004225',
        }}
      />

      {/* 📌 Event Info */}
      {loading ? (
        <Text style={{ textAlign: 'center', marginTop: 20 }}>Loading events...</Text>
      ) : error ? (
        <Text style={{ textAlign: 'center', marginTop: 20, color: 'red' }}>{error}</Text>
      ) : null}

      {/* Modal for event details */}
      {/* Event Details Modal */}
      <Modal
        visible={modalVisible && !showRegForm}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView>
              {Array.isArray(modalEvents) && modalEvents.length > 0 ? (
                modalEvents.map((event, idx) => (
                  <View key={event?.id || idx} style={styles.modalCard}>
                    <Text style={styles.modalType}>Event Type: {event?.category || 'N/A'}</Text>
                    <Text style={styles.modalTitle}>Event Title: "{event?.name || ''}"</Text>
                    <Text style={styles.modalTime}>Time: {event?.time || 'N/A'}</Text>
                    <Text style={styles.modalLocation}>Location: {event?.location || 'N/A'}</Text>
                    {event?.description && (
                      <Text style={styles.modalDescription}>{event.description}</Text>
                    )}
                    <Pressable
                      style={styles.registerButton}
                      onPress={() => {
                        setShowRegForm(true);
                        setRegEvent(event);
                        setModalVisible(false);
                      }}
                    >
                      <Text style={styles.registerButtonText}>Register</Text>
                    </Pressable>
                  </View>
                ))
              ) : (
                <Text style={{ textAlign: 'center', marginTop: 20 }}>No events for this date.</Text>
              )}
            </ScrollView>
            <Pressable style={styles.closeButton} onPress={() => setModalVisible(false)}>
              <Text style={styles.closeButtonText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Registration Form Modal - appears only after clicking Register, and event modal disappears */}
      <Modal
        visible={showRegForm}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowRegForm(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[styles.modalContent, { maxHeight: '95%' }]}>  
            <ScrollView>
              <Text style={{ fontSize: 22, fontWeight: 'bold', color: '#222', marginBottom: 4 }}>{regEvent?.name}</Text>
              <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#222', marginBottom: 8 }}>Registration Form</Text>
              <Text style={{ color: '#333', marginBottom: 2 }}>Host: {regEvent?.host || 'DTI Batangas'}</Text>
              <Text style={{ color: '#333', marginBottom: 2 }}>Schedule: {selectedDate} | {regEvent?.time}</Text>
              <Text style={{ color: '#333', marginBottom: 2 }}>Resource Speaker: {regEvent?.resource_speaker || 'N/A'}</Text>
              {/* Email */}
              <Text style={styles.formLabel}>Email *</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Iyong email"
                value={form.email}
                onChangeText={v => setForm(f => ({ ...f, email: v }))}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              {/* Complete Name */}
              <Text style={styles.formLabel}>Complete Name (First Name, MI, Last Name) *</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Iyong sagot"
                value={form.complete_name}
                onChangeText={v => setForm(f => ({ ...f, complete_name: v }))}
              />
              {/* Invited by */}
              <Text style={styles.formLabel}>Invited by: *</Text>
              {[
                'Negosyo Center Balayan',
                'Negosyo Center Batangas City',
                'Negosyo Center Balete',
                'Negosyo Center Bauan',
                'Negosyo Center Calaca',
                'Negosyo Center Calatagan',
                'Negosyo Center Cuenca',
                'Negosyo Center Ibaan',
                'Negosyo Center Laurel',
                'Negosyo Center Lemery',
                'Negosyo Center Lian',
                'Negosyo Center Lipa City',
                'Negosyo Center Lobo',
                'Negosyo Center Mabini',
                'Negosyo Center Malvar',
                'Negosyo Center Mataas Na Kahoy',
                'Negosyo Center Nasugbu',
                'Negosyo Center Padre Garcia',
                'Negosyo Center Rosario',
                'Negosyo Center San Jose',
                'Negosyo Center San Juan',
                'Negosyo Center San Pascual',
                'Negosyo Center Santo Tomas City',
                'Negosyo Center Taal',
                'Negosyo Center Talisay',
                'Negosyo Center Tanauan City',
                'Negosyo Center Taysan',
                'Negosyo Center Tuy',
                'DTI Batangas FB Page',
              ].map(option => (
                <TouchableOpacity
                  key={option}
                  style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}
                  onPress={() => setForm(f => ({ ...f, invited_by: option }))}
                >
                  <View style={{
                    height: 18,
                    width: 18,
                    borderRadius: 9,
                    borderWidth: 2,
                    borderColor: '#2ecc71',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 8,
                  }}>
                    {form.invited_by === option && (
                      <View style={{ height: 10, width: 10, borderRadius: 5, backgroundColor: '#2ecc71' }} />
                    )}
                  </View>
                  <Text>{option}</Text>
                </TouchableOpacity>
              ))}
              {/* Sex */}
              <Text style={styles.formLabel}>Sex *</Text>
              {['Male', 'Female'].map(option => (
                <TouchableOpacity
                  key={option}
                  style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}
                  onPress={() => setForm(f => ({ ...f, sex: option }))}
                >
                  <View style={{
                    height: 18,
                    width: 18,
                    borderRadius: 9,
                    borderWidth: 2,
                    borderColor: '#2ecc71',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 8,
                  }}>
                    {form.sex === option && (
                      <View style={{ height: 10, width: 10, borderRadius: 5, backgroundColor: '#2ecc71' }} />
                    )}
                  </View>
                  <Text>{option}</Text>
                </TouchableOpacity>
              ))}
              {/* Age */}
              <Text style={styles.formLabel}>Age *</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Iyong edad"
                value={form.age}
                onChangeText={v => setForm(f => ({ ...f, age: v }))}
                keyboardType="numeric"
              />
              {/* Social Classification */}
              <Text style={styles.formLabel}>Social Classification *</Text>
              {['Abled', 'Differently-Abled', 'Indigenous Person'].map(option => (
                <TouchableOpacity
                  key={option}
                  style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}
                  onPress={() => setForm(f => ({ ...f, social_classification: option }))}
                >
                  <View style={{
                    height: 18,
                    width: 18,
                    borderRadius: 9,
                    borderWidth: 2,
                    borderColor: '#2ecc71',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 8,
                  }}>
                    {form.social_classification === option && (
                      <View style={{ height: 10, width: 10, borderRadius: 5, backgroundColor: '#2ecc71' }} />
                    )}
                  </View>
                  <Text>{option}</Text>
                </TouchableOpacity>
              ))}
              {/* Is OFW */}
              <Text style={styles.formLabel}>OFW? *</Text>
              {['Yes', 'No'].map(option => (
                <TouchableOpacity
                  key={option}
                  style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}
                  onPress={() => setForm(f => ({ ...f, is_ofw: option.toLowerCase() }))}
                >
                  <View style={{
                    height: 18,
                    width: 18,
                    borderRadius: 9,
                    borderWidth: 2,
                    borderColor: '#2ecc71',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 8,
                  }}>
                    {form.is_ofw === option.toLowerCase() && (
                      <View style={{ height: 10, width: 10, borderRadius: 5, backgroundColor: '#2ecc71' }} />
                    )}
                  </View>
                  <Text>{option}</Text>
                </TouchableOpacity>
              ))}
              {/* Residence */}
              <Text style={styles.formLabel}>Residence *</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Iyong tirahan"
                value={form.residence}
                onChangeText={v => setForm(f => ({ ...f, residence: v }))}
              />
              {/* Business Name */}
              <Text style={styles.formLabel}>Business Name</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Iyong negosyo (optional)"
                value={form.business_name}
                onChangeText={v => setForm(f => ({ ...f, business_name: v }))}
              />
              {/* Business Address */}
              <Text style={styles.formLabel}>Business Address</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Address ng negosyo (optional)"
                value={form.business_address}
                onChangeText={v => setForm(f => ({ ...f, business_address: v }))}
              />
              {/* Position/Designation */}
              <Text style={styles.formLabel}>Position/Designation *</Text>
              {['Owner/Manager', 'Employee', 'N/A', 'Other'].map(option => (
                <TouchableOpacity
                  key={option}
                  style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}
                  onPress={() => setForm(f => ({ ...f, position: option }))}
                >
                  <View style={{
                    height: 18,
                    width: 18,
                    borderRadius: 9,
                    borderWidth: 2,
                    borderColor: '#2ecc71',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 8,
                  }}>
                    {form.position === option && (
                      <View style={{ height: 10, width: 10, borderRadius: 5, backgroundColor: '#2ecc71' }} />
                    )}
                  </View>
                  <Text>{option}</Text>
                </TouchableOpacity>
              ))}
              {/* Position Other */}
              {form.position === 'Other' && (
                <TextInput
                  style={styles.formInput}
                  placeholder="Iba pa (optional)"
                  value={form.position_other}
                  onChangeText={v => setForm(f => ({ ...f, position_other: v }))}
                />
              )}
              {/* Position Other */}
              <Text style={styles.formLabel}>If Other, specify</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Iba pa (optional)"
                value={form.position_other}
                onChangeText={v => setForm(f => ({ ...f, position_other: v }))}
              />
              {/* Contact Number */}
              <Text style={styles.formLabel}>Contact Number *</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Iyong numero"
                value={form.contact_number}
                onChangeText={v => setForm(f => ({ ...f, contact_number: v }))}
                keyboardType="phone-pad"
              />
              {/* Ecommerce */}
              <Text style={styles.formLabel}>Doing E-commerce? *</Text>
              {[
                'YES, Facebook page',
                'YES, Lazada/Shopee/Zalora',
                'YES, Other online platform',
                'NO',
                'Other',
              ].map(option => (
                <TouchableOpacity
                  key={option}
                  style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}
                  onPress={() => {
                    if (option === 'Other') {
                      setForm(f => ({ ...f, ecommerce: f.ecommerce.includes(option) ? f.ecommerce.filter((e: string) => e !== option) : [...f.ecommerce, option] }));
                    } else {
                      setForm(f => ({ ...f, ecommerce: f.ecommerce.includes(option) ? f.ecommerce.filter((e: string) => e !== option) : [...f.ecommerce.filter((e: string) => e !== 'NO'), option] }));
                    }
                  }}
                >
                  <View style={{
                    height: 18,
                    width: 18,
                    borderRadius: 4,
                    borderWidth: 2,
                    borderColor: '#2ecc71',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 8,
                  }}>
                    {form.ecommerce.includes(option) && (
                      <View style={{ height: 10, width: 10, borderRadius: 2, backgroundColor: '#2ecc71' }} />
                    )}
                  </View>
                  <Text>{option}</Text>
                </TouchableOpacity>
              ))}
              {/* Ecommerce Other */}
              {form.ecommerce.includes('Other') && (
                <TextInput
                  style={styles.formInput}
                  placeholder="Iba pa (optional)"
                  value={form.ecommerce_other}
                  onChangeText={v => setForm(f => ({ ...f, ecommerce_other: v }))}
                />
              )}
              {/* Ecommerce Other */}
              <Text style={styles.formLabel}>If Other, specify</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Iba pa (optional)"
                value={form.ecommerce_other}
                onChangeText={v => setForm(f => ({ ...f, ecommerce_other: v }))}
              />
              {/* Question */}
              <Text style={styles.formLabel}>Send in your questions regarding the topic (If none, please leave it blank).</Text>
              <TextInput
                style={styles.formInput}
                placeholder="Tanong (optional)"
                value={form.question}
                onChangeText={v => setForm(f => ({ ...f, question: v }))}
              />

              {/* Submit Button */}
              {/* Show validation errors if any */}
              {Object.keys(formErrors).length > 0 && (
                <View style={{ backgroundColor: '#ffeaea', borderRadius: 8, padding: 8, marginBottom: 8 }}>
                  {Object.entries(formErrors).map(([field, errors]) => (
                    <Text key={field} style={{ color: '#c00', fontSize: 13 }}>
                      {errors.join(' ')}
                    </Text>
                  ))}
                </View>
              )}
              <Pressable
                style={[styles.registerButton, { marginTop: 16, opacity: formLoading ? 0.6 : 1 }]}
                disabled={formLoading}
                onPress={async () => {
                  setFormLoading(true);
                  setFormErrors({});
                  try {
                    const payload = {
                      ...form,
                      event_id: Number(regEvent?.id || regEvent?.event_id),
                      age: form.age ? parseInt(form.age, 10) : undefined,
                      is_ofw: String(form.is_ofw) === 'true',
                    };
                    const res = await fetch(`${BASE_URL.replace(/\/$/, '')}/registration`, {
                      method: 'POST',
                      headers: { ...API_CONFIG.headers, 'Content-Type': 'application/json' },
                      body: JSON.stringify(payload),
                    });
                    const data = await res.json();
                    if (res.ok && data.success) {
                      Alert.alert('Success', 'Registration submitted!');
                      setShowRegForm(false);
                      setFormLoading(false);
                      setForm({
                        email: '',
                        complete_name: '',
                        invited_by: '',
                        sex: '',
                        age: '',
                        social_classification: '',
                        is_ofw: '',
                        residence: '',
                        business_name: '',
                        business_address: '',
                        position: '',
                        position_other: '',
                        contact_number: '',
                        ecommerce: [],
                        ecommerce_other: '',
                        question: '',
                      });
                    } else if (res.status === 422 && data.errors) {
                      setFormErrors(data.errors);
                      setFormLoading(false);
                    } else {
                      Alert.alert('Error', data.message || 'Registration failed.');
                      setFormLoading(false);
                    }
                  } catch (e) {
                    Alert.alert('Error', 'Network error.');
                    setFormLoading(false);
                  }
                }}
              >
                <Text style={styles.registerButtonText}>{formLoading ? 'Submitting...' : 'Submit'}</Text>
              </Pressable>
              <Pressable style={styles.closeButton} onPress={() => setShowRegForm(false)}>
                <Text style={styles.closeButtonText}>Cancel</Text>
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
      {/* Show a preview of upcoming events below calendar if you want, or leave blank */}
      {/* You can add an upcoming events list here if needed */}
    </View>
  );
}

const styles = StyleSheet.create({
  formLabel: {
    fontWeight: 'bold',
    color: '#222',
    marginTop: 10,
    marginBottom: 2,
  },
  formInput: {
    borderWidth: 1,
    borderColor: '#2ecc71',
    borderRadius: 8,
    padding: 10,
    marginBottom: 4,
    backgroundColor: '#fff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 8,
  },
  modalCard: {
    marginBottom: 20,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 15,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
    elevation: 4,
  },
  modalType: {
    fontWeight: 'bold',
    color: '#004225',
    marginBottom: 4,
  },
  modalTitle: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 4,
    color: '#222',
  },
  modalTime: {
    color: '#333',
    marginBottom: 2,
  },
  modalLocation: {
    color: '#333',
    marginBottom: 2,
  },
  modalDescription: {
    color: '#555',
    marginBottom: 8,
  },
  registerButton: {
    backgroundColor: '#2ecc71',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignSelf: 'flex-end',
  },
  registerButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  closeButton: {
    marginTop: 10,
    backgroundColor: '#ddd',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#333',
    fontWeight: 'bold',
    fontSize: 16,
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 10,
    paddingHorizontal: 15,
    backgroundColor: '#f9f9f9',
    borderBottomWidth: 1,
    borderColor: '#ddd',
  },
  backButton: {
    marginRight: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
  },
  legendColor: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 6,
  },
  legendText: {
    fontSize: 14,
    color: '#333',
  },
  eventCard: {
    marginTop: 20,
    marginHorizontal: 20,
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
    elevation: 4,
  },
  eventText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
});

import { useMemo, useState } from "react";
import {
  Alert,
  ImageBackground,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type Louage = {
  id: string;
  name: string;
  seats: number;
};

type RouteItem = {
  id: string;
  from: string;
  to: string;
  price: string;
  louages: Louage[];
};

type Driver = {
  id: string;
  name: string;
  phone: string;
  password: string;
  routeId: string;
  louageId: string;
};

type ScreenMode =
  | "home"
  | "client"
  | "chauffeur-login"
  | "chauffeur-dashboard"
  | "admin-login"
  | "admin-dashboard";

const initialRoutes: RouteItem[] = [
  {
    id: "r1",
    from: "Siliana",
    to: "Tunis",
    price: "12 DT",
    louages: [
      { id: "l1", name: "Louage 1", seats: 2 },
      { id: "l2", name: "Louage 2", seats: 5 },
      { id: "l3", name: "Louage 3", seats: 8 },
    ],
  },
  {
    id: "r2",
    from: "Siliana",
    to: "Kef",
    price: "8 DT",
    louages: [
      { id: "l4", name: "Louage 1", seats: 1 },
      { id: "l5", name: "Louage 2", seats: 4 },
    ],
  },
];

const initialDrivers: Driver[] = [
  {
    id: "d1",
    name: "Mohamed",
    phone: "22123456",
    password: "1234",
    routeId: "r1",
    louageId: "l2",
  },
  {
    id: "d2",
    name: "Ali",
    phone: "55111111",
    password: "1234",
    routeId: "r2",
    louageId: "l4",
  },
];

const ADMIN_PHONE = "99999999";
const ADMIN_PASSWORD = "admin123";
const MAX_SEATS = 8;

export default function AppScreen() {
  const [mode, setMode] = useState<ScreenMode>("home");
  const [routes, setRoutes] = useState<RouteItem[]>(initialRoutes);
  const [drivers, setDrivers] = useState<Driver[]>(initialDrivers);
  const [openedRouteId, setOpenedRouteId] = useState<string | null>(null);

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loggedInDriverId, setLoggedInDriverId] = useState<string | null>(null);

  const [adminPhone, setAdminPhone] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  const [newDriverName, setNewDriverName] = useState("");
  const [newDriverPhone, setNewDriverPhone] = useState("");
  const [newDriverPassword, setNewDriverPassword] = useState("");

  const [newRouteFrom, setNewRouteFrom] = useState("");
  const [newRouteTo, setNewRouteTo] = useState("");
  const [newRoutePrice, setNewRoutePrice] = useState("");

  const [selectedRouteId, setSelectedRouteId] = useState(initialRoutes[0]?.id ?? "");
  const [selectedLouageId, setSelectedLouageId] = useState(
    initialRoutes[0]?.louages[0]?.id ?? ""
  );

  const loggedInDriver = useMemo(
    () => drivers.find((driver) => driver.id === loggedInDriverId) ?? null,
    [drivers, loggedInDriverId]
  );

  const driverRoute = useMemo(() => {
    if (!loggedInDriver) return null;
    return routes.find((route) => route.id === loggedInDriver.routeId) ?? null;
  }, [loggedInDriver, routes]);

  const driverLouage = useMemo(() => {
    if (!loggedInDriver || !driverRoute) return null;
    return driverRoute.louages.find((louage) => louage.id === loggedInDriver.louageId) ?? null;
  }, [loggedInDriver, driverRoute]);

  const adminSelectedRoute = useMemo(
    () => routes.find((route) => route.id === selectedRouteId) ?? null,
    [routes, selectedRouteId]
  );

  const availableLouagesForAdmin = adminSelectedRoute?.louages ?? [];

  const toggleRoute = (routeId: string) => {
    setOpenedRouteId((current) => (current === routeId ? null : routeId));
  };

  const reserveLouage = (routeId: string, louageId: string) => {
    setRoutes((currentRoutes) =>
      currentRoutes.map((route) => {
        if (route.id !== routeId) return route;

        return {
          ...route,
          louages: route.louages.map((louage) => {
            if (louage.id !== louageId) return louage;

            if (louage.seats <= 0) {
              Alert.alert("Complet", "Ma famech blayes fi louage hedha.");
              return louage;
            }

            Alert.alert(
              "Réservation confirmée",
              `T7ajzit f ${route.from} → ${route.to} | ${louage.name}`
            );

            return { ...louage, seats: louage.seats - 1 };
          }),
        };
      })
    );
  };

  const handleDriverLogin = () => {
    const driver = drivers.find(
      (item) => item.phone === phone && item.password === password
    );

    if (!driver) {
      Alert.alert("Erreur", "Numéro ou mot de passe incorrect");
      return;
    }

    setLoggedInDriverId(driver.id);
    setMode("chauffeur-dashboard");
  };

  const handleAdminLogin = () => {
    if (adminPhone === ADMIN_PHONE && adminPassword === ADMIN_PASSWORD) {
      setIsAdminLoggedIn(true);
      setMode("admin-dashboard");
      return;
    }

    Alert.alert("Erreur", "Admin login incorrect");
  };

  const addPassenger = () => {
    if (!loggedInDriver || !driverRoute || !driverLouage) return;

    if (driverLouage.seats <= 0) {
      Alert.alert("Complet", "Ma famech blayes mazelt.");
      return;
    }

    setRoutes((currentRoutes) =>
      currentRoutes.map((route) => {
        if (route.id !== driverRoute.id) return route;

        return {
          ...route,
          louages: route.louages.map((louage) => {
            if (louage.id !== driverLouage.id) return louage;
            return { ...louage, seats: louage.seats - 1 };
          }),
        };
      })
    );
  };

  const removePassenger = () => {
    if (!loggedInDriver || !driverRoute || !driverLouage) return;

    if (driverLouage.seats >= MAX_SEATS) {
      Alert.alert("Info", "Le louage déjà vide.");
      return;
    }

    setRoutes((currentRoutes) =>
      currentRoutes.map((route) => {
        if (route.id !== driverRoute.id) return route;

        return {
          ...route,
          louages: route.louages.map((louage) => {
            if (louage.id !== driverLouage.id) return louage;
            return { ...louage, seats: louage.seats + 1 };
          }),
        };
      })
    );
  };

  const createDriverAccount = () => {
    if (!newDriverName || !newDriverPhone || !newDriverPassword) {
      Alert.alert("Erreur", "3abbi les champs lkol.");
      return;
    }

    if (!selectedRouteId || !selectedLouageId) {
      Alert.alert("Erreur", "Ikhtar ligne w louage.");
      return;
    }

    const phoneExists = drivers.some((driver) => driver.phone === newDriverPhone);
    if (phoneExists) {
      Alert.alert("Erreur", "Numéro déjà utilisé.");
      return;
    }

    const newDriver: Driver = {
      id: `d${Date.now()}`,
      name: newDriverName,
      phone: newDriverPhone,
      password: newDriverPassword,
      routeId: selectedRouteId,
      louageId: selectedLouageId,
    };

    setDrivers((current) => [...current, newDriver]);

    Alert.alert(
      "Succès",
      `Compte créé pour ${newDriverName}\nTéléphone: ${newDriverPhone}`
    );

    setNewDriverName("");
    setNewDriverPhone("");
    setNewDriverPassword("");
  };

  const addRoute = () => {
    if (!newRouteFrom.trim() || !newRouteTo.trim() || !newRoutePrice.trim()) {
      Alert.alert("Erreur", "3abbi from / to / price.");
      return;
    }

    const alreadyExists = routes.some(
      (route) =>
        route.from.toLowerCase() === newRouteFrom.trim().toLowerCase() &&
        route.to.toLowerCase() === newRouteTo.trim().toLowerCase()
    );

    if (alreadyExists) {
      Alert.alert("Erreur", "Ligne déjà موجودة.");
      return;
    }

    const routeId = `r${Date.now()}`;

    const newRoute: RouteItem = {
      id: routeId,
      from: newRouteFrom.trim(),
      to: newRouteTo.trim(),
      price: newRoutePrice.trim(),
      louages: [],
    };

    setRoutes((current) => [...current, newRoute]);
    setSelectedRouteId(routeId);
    setSelectedLouageId("");
    setNewRouteFrom("");
    setNewRouteTo("");
    setNewRoutePrice("");

    Alert.alert("Succès", "Ligne ajoutée avec succès.");
  };

  const addLouageToRoute = (routeId: string) => {
    if (!routeId) {
      Alert.alert("Erreur", "Ikhtar ligne.");
      return;
    }

    const targetRoute = routes.find((route) => route.id === routeId);
    const nextNumber = (targetRoute?.louages.length ?? 0) + 1;
    const newLouageId = `l${Date.now()}`;

    setRoutes((currentRoutes) =>
      currentRoutes.map((route) => {
        if (route.id !== routeId) return route;

        const newLouage: Louage = {
          id: newLouageId,
          name: `Louage ${nextNumber}`,
          seats: MAX_SEATS,
        };

        return {
          ...route,
          louages: [...route.louages, newLouage],
        };
      })
    );

    if (selectedRouteId === routeId) {
      setSelectedLouageId(newLouageId);
    }

    Alert.alert("Succès", `Louage ${nextNumber} ajouté.`);
  };

  const moveLouageUp = (routeId: string, louageId: string) => {
    setRoutes((currentRoutes) =>
      currentRoutes.map((route) => {
        if (route.id !== routeId) return route;

        const index = route.louages.findIndex((louage) => louage.id === louageId);
        if (index <= 0) return route;

        const updatedLouages = [...route.louages];
        [updatedLouages[index - 1], updatedLouages[index]] = [
          updatedLouages[index],
          updatedLouages[index - 1],
        ];

        return {
          ...route,
          louages: updatedLouages,
        };
      })
    );
  };

  const moveLouageDown = (routeId: string, louageId: string) => {
    setRoutes((currentRoutes) =>
      currentRoutes.map((route) => {
        if (route.id !== routeId) return route;

        const index = route.louages.findIndex((louage) => louage.id === louageId);
        if (index === -1 || index >= route.louages.length - 1) return route;

        const updatedLouages = [...route.louages];
        [updatedLouages[index], updatedLouages[index + 1]] = [
          updatedLouages[index + 1],
          updatedLouages[index],
        ];

        return {
          ...route,
          louages: updatedLouages,
        };
      })
    );
  };

  const markLouageAsDeparted = (routeId: string, louageId: string) => {
    const targetRoute = routes.find((route) => route.id === routeId);
    const targetLouage = targetRoute?.louages.find((louage) => louage.id === louageId);

    if (!targetRoute || !targetLouage) return;

    Alert.alert(
      "Confirmer départ",
      `${targetLouage.name} bech yetsana7a men liste. T7eb تكمل؟`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Oui",
          style: "destructive",
          onPress: () => {
            setRoutes((currentRoutes) =>
              currentRoutes.map((route) => {
                if (route.id !== routeId) return route;

                return {
                  ...route,
                  louages: route.louages.filter((louage) => louage.id !== louageId),
                };
              })
            );

            setDrivers((currentDrivers) =>
              currentDrivers.filter(
                (driver) => !(driver.routeId === routeId && driver.louageId === louageId)
              )
            );

            if (selectedRouteId === routeId && selectedLouageId === louageId) {
              const updatedRoute = routes.find((route) => route.id === routeId);
              const remainingLouages =
                updatedRoute?.louages.filter((louage) => louage.id !== louageId) ?? [];
              setSelectedLouageId(remainingLouages[0]?.id ?? "");
            }
          },
        },
      ]
    );
  };

  const handleSelectRouteForAdmin = (routeId: string) => {
    setSelectedRouteId(routeId);
    const foundRoute = routes.find((route) => route.id === routeId);
    if (foundRoute && foundRoute.louages.length > 0) {
      setSelectedLouageId(foundRoute.louages[0].id);
    } else {
      setSelectedLouageId("");
    }
  };

  const logoutDriver = () => {
    setLoggedInDriverId(null);
    setPhone("");
    setPassword("");
    setMode("home");
  };

  const logoutAdmin = () => {
    setIsAdminLoggedIn(false);
    setAdminPhone("");
    setAdminPassword("");
    setMode("home");
  };

  const getDriverStatus = () => {
    if (!driverLouage) return "Inconnu";
    if (driverLouage.seats === 0) return "Complet";
    if (driverLouage.seats <= 2) return "Presque complet";
    return "Disponible";
  };

  return (
    <ImageBackground
      source={require("../../assets/images/bg.jpg")}
      style={styles.background}
      imageStyle={styles.backgroundImage}
      resizeMode="cover"
    >
      <StatusBar barStyle="light-content" />
      <View style={styles.overlay}>
        <SafeAreaView style={styles.safeArea}>
          {mode === "home" && (
            <View style={styles.centerContainer}>
              <Text style={styles.bigIcon}>🚗</Text>
              <Text style={styles.homeTitle}>Blasa</Text>
              <Text style={styles.homeSubtitle}>Ikhtar kifeh تحب تدخل للapp</Text>

              <View style={styles.homeCard}>
                <Pressable
                  style={styles.primaryButton}
                  onPress={() => setMode("client")}
                >
                  <Text style={styles.primaryButtonText}>Entrer comme Client</Text>
                </Pressable>

                <Pressable
                  style={styles.secondaryMainButton}
                  onPress={() => setMode("chauffeur-login")}
                >
                  <Text style={styles.secondaryMainButtonText}>
                    Entrer comme Chauffeur
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.adminMainButton}
                  onPress={() => setMode("admin-login")}
                >
                  <Text style={styles.adminMainButtonText}>
                    Entrer comme Admin / Agent
                  </Text>
                </Pressable>
              </View>
            </View>
          )}

          {mode === "client" && (
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.topBar}>
                <Pressable
                  style={styles.backButton}
                  onPress={() => {
                    setOpenedRouteId(null);
                    setMode("home");
                  }}
                >
                  <Text style={styles.backButtonText}>← Retour</Text>
                </Pressable>
              </View>

              <Text style={styles.sectionTitle}>Partie Client</Text>
              <Text style={styles.sectionSubtitle}>
                Ikhtar trajet w chouf ordre mta3 louajet
              </Text>

              {routes.map((route) => {
                const isOpened = openedRouteId === route.id;
                const nextLouage = route.louages.find((louage) => louage.seats > 0);
                const totalSeats = route.louages.reduce(
                  (sum, louage) => sum + louage.seats,
                  0
                );

                return (
                  <View key={route.id} style={styles.routeCard}>
                    <Pressable
                      style={styles.routeHeader}
                      onPress={() => toggleRoute(route.id)}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={styles.routeTitle}>
                          {route.from} → {route.to}
                        </Text>

                        <Text style={styles.routeSubtext}>
                          {route.louages.length} louages • {totalSeats} blayes disponibles
                        </Text>

                        <Text style={styles.nextLouageText}>
                          {nextLouage
                            ? `Prochain à partir: ${nextLouage.name}`
                            : route.louages.length === 0
                            ? "Pas encore de louages ouverts"
                            : "Tous les louages sont complets"}
                        </Text>
                      </View>

                      <View style={styles.priceBadge}>
                        <Text style={styles.priceBadgeText}>{route.price}</Text>
                      </View>
                    </Pressable>

                    <Text style={styles.tapHint}>
                      {isOpened ? "↑ Sakkar liste" : "↓ Afficher les louages"}
                    </Text>

                    {isOpened && (
                      <View style={styles.louagesList}>
                        {route.louages.length === 0 ? (
                          <View style={styles.emptyLouageBox}>
                            <Text style={styles.emptyLouageText}>
                              Mazel ma fama 7atta louage ma7loul.
                            </Text>
                          </View>
                        ) : (
                          route.louages.map((louage, index) => {
                            const isNext =
                              nextLouage !== undefined && nextLouage.id === louage.id;

                            return (
                              <View key={louage.id} style={styles.louageCard}>
                                <View style={styles.louageTopRow}>
                                  <View>
                                    <Text style={styles.louageName}>{louage.name}</Text>
                                    <Text style={styles.orderText}>
                                      Ordre: {index + 1}
                                    </Text>
                                    {isNext && (
                                      <Text style={styles.nextBadgeText}>
                                        Prochain à partir
                                      </Text>
                                    )}
                                  </View>

                                  <Text
                                    style={[
                                      styles.louageSeats,
                                      louage.seats === 0
                                        ? styles.seatsRed
                                        : louage.seats <= 2
                                        ? styles.seatsOrange
                                        : styles.seatsGreen,
                                    ]}
                                  >
                                    {louage.seats} place{louage.seats !== 1 ? "s" : ""}
                                  </Text>
                                </View>

                                <Pressable
                                  style={[
                                    styles.reserveButton,
                                    louage.seats === 0 && styles.reserveButtonDisabled,
                                  ]}
                                  onPress={() => reserveLouage(route.id, louage.id)}
                                  disabled={louage.seats === 0}
                                >
                                  <Text style={styles.reserveButtonText}>
                                    {louage.seats === 0 ? "Complet" : "Réserver"}
                                  </Text>
                                </Pressable>
                              </View>
                            );
                          })
                        )}
                      </View>
                    )}
                  </View>
                );
              })}
            </ScrollView>
          )}

          {mode === "chauffeur-login" && (
            <View style={styles.centerContainer}>
              <View style={styles.topBar}>
                <Pressable
                  style={styles.backButton}
                  onPress={() => setMode("home")}
                >
                  <Text style={styles.backButtonText}>← Retour</Text>
                </Pressable>
              </View>

              <Text style={styles.bigIcon}>🚖</Text>
              <Text style={styles.homeTitle}>Chauffeur Login</Text>
              <Text style={styles.homeSubtitle}>
                Odkhol b numéro w mot de passe
              </Text>

              <View style={styles.formCard}>
                <Text style={styles.label}>Numéro de téléphone</Text>
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="Ex: 22123456"
                  placeholderTextColor="#8A8F9E"
                  keyboardType="phone-pad"
                  style={styles.input}
                />

                <Text style={styles.label}>Mot de passe</Text>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Mot de passe"
                  placeholderTextColor="#8A8F9E"
                  secureTextEntry
                  style={styles.input}
                />

                <Pressable style={styles.loginButton} onPress={handleDriverLogin}>
                  <Text style={styles.loginButtonText}>Se connecter</Text>
                </Pressable>

                <Text style={styles.helperText}>Test: 22123456 / 1234</Text>
              </View>
            </View>
          )}

          {mode === "chauffeur-dashboard" &&
            loggedInDriver &&
            driverRoute &&
            driverLouage && (
              <View style={styles.centerContainer}>
                <View style={styles.topBar}>
                  <Pressable style={styles.backButton} onPress={logoutDriver}>
                    <Text style={styles.backButtonText}>← Déconnexion</Text>
                  </Pressable>
                </View>

                <Text style={styles.sectionTitle}>Partie Chauffeur</Text>
                <Text style={styles.sectionSubtitle}>Dashboard mta3 chauffeur</Text>

                <View style={styles.driverCard}>
                  <Text style={styles.driverName}>{loggedInDriver.name}</Text>

                  <View style={styles.row}>
                    <Text style={styles.rowLabel}>Ligne</Text>
                    <Text style={styles.rowValue}>
                      {driverRoute.from} → {driverRoute.to}
                    </Text>
                  </View>

                  <View style={styles.row}>
                    <Text style={styles.rowLabel}>Louage</Text>
                    <Text style={styles.rowValue}>{driverLouage.name}</Text>
                  </View>

                  <View style={styles.row}>
                    <Text style={styles.rowLabel}>Ordre</Text>
                    <Text style={styles.rowValue}>
                      {driverRoute.louages.findIndex(
                        (louage) => louage.id === driverLouage.id
                      ) + 1}
                    </Text>
                  </View>

                  <View style={styles.row}>
                    <Text style={styles.rowLabel}>Statut</Text>
                    <Text
                      style={[
                        styles.statusValue,
                        getDriverStatus() === "Complet"
                          ? styles.statusRed
                          : getDriverStatus() === "Presque complet"
                          ? styles.statusOrange
                          : styles.statusGreen,
                      ]}
                    >
                      {getDriverStatus()}
                    </Text>
                  </View>

                  <View style={styles.seatsBox}>
                    <Text style={styles.seatsTitle}>Places restantes</Text>
                    <Text style={styles.seatsNumber}>{driverLouage.seats} / {MAX_SEATS}</Text>
                  </View>

                  <View style={styles.buttonsRow}>
                    <Pressable style={styles.actionButton} onPress={addPassenger}>
                      <Text style={styles.actionButtonText}>+ Passager</Text>
                    </Pressable>

                    <Pressable
                      style={styles.secondaryButton}
                      onPress={removePassenger}
                    >
                      <Text style={styles.secondaryButtonText}>- Passager</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            )}

          {mode === "admin-login" && (
            <View style={styles.centerContainer}>
              <View style={styles.topBar}>
                <Pressable
                  style={styles.backButton}
                  onPress={() => setMode("home")}
                >
                  <Text style={styles.backButtonText}>← Retour</Text>
                </Pressable>
              </View>

              <Text style={styles.bigIcon}>🛠️</Text>
              <Text style={styles.homeTitle}>Admin / Agent Login</Text>
              <Text style={styles.homeSubtitle}>Dkhol b compte admin</Text>

              <View style={styles.formCard}>
                <Text style={styles.label}>Admin téléphone</Text>
                <TextInput
                  value={adminPhone}
                  onChangeText={setAdminPhone}
                  placeholder="Ex: 99999999"
                  placeholderTextColor="#8A8F9E"
                  keyboardType="phone-pad"
                  style={styles.input}
                />

                <Text style={styles.label}>Admin mot de passe</Text>
                <TextInput
                  value={adminPassword}
                  onChangeText={setAdminPassword}
                  placeholder="Mot de passe"
                  placeholderTextColor="#8A8F9E"
                  secureTextEntry
                  style={styles.input}
                />

                <Pressable style={styles.loginButton} onPress={handleAdminLogin}>
                  <Text style={styles.loginButtonText}>Se connecter</Text>
                </Pressable>

                <Text style={styles.helperText}>
                  Test admin: 99999999 / admin123
                </Text>
              </View>
            </View>
          )}

          {mode === "admin-dashboard" && isAdminLoggedIn && (
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.topBar}>
                <Pressable style={styles.backButton} onPress={logoutAdmin}>
                  <Text style={styles.backButtonText}>← Déconnexion</Text>
                </Pressable>
              </View>

              <Text style={styles.sectionTitle}>Admin / Agent Dashboard</Text>
              <Text style={styles.sectionSubtitle}>
                Gestion des lignes, ordre des louages et comptes chauffeurs
              </Text>

              <View style={styles.driverCard}>
                <Text style={styles.driverName}>Ajouter une ligne</Text>

                <Text style={styles.label}>Ville départ</Text>
                <TextInput
                  value={newRouteFrom}
                  onChangeText={setNewRouteFrom}
                  placeholder="Ex: Siliana"
                  placeholderTextColor="#8A8F9E"
                  style={styles.input}
                />

                <Text style={styles.label}>Ville arrivée</Text>
                <TextInput
                  value={newRouteTo}
                  onChangeText={setNewRouteTo}
                  placeholder="Ex: Sousse"
                  placeholderTextColor="#8A8F9E"
                  style={styles.input}
                />

                <Text style={styles.label}>Prix</Text>
                <TextInput
                  value={newRoutePrice}
                  onChangeText={setNewRoutePrice}
                  placeholder="Ex: 15 DT"
                  placeholderTextColor="#8A8F9E"
                  style={styles.input}
                />

                <Pressable style={styles.loginButton} onPress={addRoute}>
                  <Text style={styles.loginButtonText}>Ajouter ligne</Text>
                </Pressable>
              </View>

              <View style={[styles.driverCard, { marginTop: 16 }]}>
                <Text style={styles.driverName}>Gérer les louages</Text>

                <Text style={styles.label}>Choisir ligne</Text>
                <View style={styles.selectList}>
                  {routes.map((route) => {
                    const isSelected = selectedRouteId === route.id;
                    return (
                      <Pressable
                        key={route.id}
                        style={[
                          styles.selectItem,
                          isSelected && styles.selectItemActive,
                        ]}
                        onPress={() => handleSelectRouteForAdmin(route.id)}
                      >
                        <Text
                          style={[
                            styles.selectItemText,
                            isSelected && styles.selectItemTextActive,
                          ]}
                        >
                          {route.from} → {route.to}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Pressable
                  style={styles.loginButton}
                  onPress={() => addLouageToRoute(selectedRouteId)}
                >
                  <Text style={styles.loginButtonText}>Ajouter louage</Text>
                </Pressable>

                <View style={{ marginTop: 16 }}>
                  <Text style={styles.label}>Ordre des louages</Text>

                  {adminSelectedRoute?.louages.length ? (
                    adminSelectedRoute.louages.map((louage, index) => (
                      <View key={louage.id} style={styles.adminLouageCard}>
                        <View style={styles.adminLouageTop}>
                          <View>
                            <Text style={styles.driverListName}>{louage.name}</Text>
                            <Text style={styles.driverListInfo}>Ordre: {index + 1}</Text>
                            <Text style={styles.driverListInfo}>
                              Places restantes: {louage.seats} / {MAX_SEATS}
                            </Text>
                          </View>

                          <View style={styles.adminBadge}>
                            <Text style={styles.adminBadgeText}>
                              {index === 0 ? "Prochain" : `#${index + 1}`}
                            </Text>
                          </View>
                        </View>

                        <View style={styles.adminButtonsWrap}>
                          <Pressable
                            style={[
                              styles.smallActionButton,
                              index === 0 && styles.smallActionButtonDisabled,
                            ]}
                            onPress={() => moveLouageUp(selectedRouteId, louage.id)}
                            disabled={index === 0}
                          >
                            <Text style={styles.smallActionButtonText}>⬆ Monter</Text>
                          </Pressable>

                          <Pressable
                            style={[
                              styles.smallSecondaryButton,
                              index === adminSelectedRoute.louages.length - 1 &&
                                styles.smallActionButtonDisabled,
                            ]}
                            onPress={() => moveLouageDown(selectedRouteId, louage.id)}
                            disabled={index === adminSelectedRoute.louages.length - 1}
                          >
                            <Text style={styles.smallSecondaryButtonText}>
                              ⬇ Descendre
                            </Text>
                          </Pressable>

                          <Pressable
                            style={styles.smallDangerButton}
                            onPress={() => markLouageAsDeparted(selectedRouteId, louage.id)}
                          >
                            <Text style={styles.smallDangerButtonText}>✅ Parti</Text>
                          </Pressable>
                        </View>
                      </View>
                    ))
                  ) : (
                    <View style={styles.emptyLouageBox}>
                      <Text style={styles.emptyLouageText}>
                        Pas encore de louages sur cette ligne.
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              <View style={[styles.driverCard, { marginTop: 16 }]}>
                <Text style={styles.driverName}>Créer compte chauffeur</Text>

                <Text style={styles.label}>Nom du chauffeur</Text>
                <TextInput
                  value={newDriverName}
                  onChangeText={setNewDriverName}
                  placeholder="Ex: Sami"
                  placeholderTextColor="#8A8F9E"
                  style={styles.input}
                />

                <Text style={styles.label}>Téléphone</Text>
                <TextInput
                  value={newDriverPhone}
                  onChangeText={setNewDriverPhone}
                  placeholder="Ex: 22334455"
                  placeholderTextColor="#8A8F9E"
                  keyboardType="phone-pad"
                  style={styles.input}
                />

                <Text style={styles.label}>Mot de passe</Text>
                <TextInput
                  value={newDriverPassword}
                  onChangeText={setNewDriverPassword}
                  placeholder="Mot de passe"
                  placeholderTextColor="#8A8F9E"
                  style={styles.input}
                />

                <Text style={styles.label}>Choisir ligne</Text>
                <View style={styles.selectList}>
                  {routes.map((route) => {
                    const isSelected = selectedRouteId === route.id;
                    return (
                      <Pressable
                        key={route.id}
                        style={[
                          styles.selectItem,
                          isSelected && styles.selectItemActive,
                        ]}
                        onPress={() => handleSelectRouteForAdmin(route.id)}
                      >
                        <Text
                          style={[
                            styles.selectItemText,
                            isSelected && styles.selectItemTextActive,
                          ]}
                        >
                          {route.from} → {route.to}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={styles.label}>Choisir louage</Text>
                <View style={styles.selectList}>
                  {availableLouagesForAdmin.length ? (
                    availableLouagesForAdmin.map((louage) => {
                      const isSelected = selectedLouageId === louage.id;
                      return (
                        <Pressable
                          key={louage.id}
                          style={[
                            styles.selectItem,
                            isSelected && styles.selectItemActive,
                          ]}
                          onPress={() => setSelectedLouageId(louage.id)}
                        >
                          <Text
                            style={[
                              styles.selectItemText,
                              isSelected && styles.selectItemTextActive,
                            ]}
                          >
                            {louage.name}
                          </Text>
                        </Pressable>
                      );
                    })
                  ) : (
                    <View style={styles.emptyLouageBox}>
                      <Text style={styles.emptyLouageText}>
                        Zid louage loul ba3d bech tnajem tcréé compte chauffeur.
                      </Text>
                    </View>
                  )}
                </View>

                <Pressable
                  style={[
                    styles.loginButton,
                    !availableLouagesForAdmin.length && styles.reserveButtonDisabled,
                  ]}
                  onPress={createDriverAccount}
                  disabled={!availableLouagesForAdmin.length}
                >
                  <Text style={styles.loginButtonText}>Créer le compte</Text>
                </Pressable>
              </View>

              <View style={[styles.driverCard, { marginTop: 16, marginBottom: 30 }]}>
                <Text style={styles.driverName}>Liste des chauffeurs</Text>

                {drivers.map((driver) => {
                  const route = routes.find((item) => item.id === driver.routeId);
                  const louage = route?.louages.find((item) => item.id === driver.louageId);

                  return (
                    <View key={driver.id} style={styles.driverListItem}>
                      <Text style={styles.driverListName}>{driver.name}</Text>
                      <Text style={styles.driverListInfo}>📞 {driver.phone}</Text>
                      <Text style={styles.driverListInfo}>
                        🚏 {route?.from} → {route?.to}
                      </Text>
                      <Text style={styles.driverListInfo}>🚖 {louage?.name ?? "Louage supprimé"}</Text>
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          )}
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  backgroundImage: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(8, 12, 25, 0.45)",
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
  },
  topBar: {
    marginBottom: 14,
  },
  backButton: {
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  backButtonText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 15,
  },
  bigIcon: {
    fontSize: 48,
    textAlign: "center",
    marginBottom: 8,
  },
  homeTitle: {
    fontSize: 34,
    fontWeight: "900",
    color: "#FFFFFF",
    textAlign: "center",
  },
  homeSubtitle: {
    fontSize: 16,
    color: "rgba(255,255,255,0.85)",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 22,
  },
  homeCard: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 24,
    padding: 18,
  },
  primaryButton: {
    backgroundColor: "#24346D",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 12,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },
  secondaryMainButton: {
    backgroundColor: "#E5E7EB",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    marginBottom: 12,
  },
  secondaryMainButtonText: {
    color: "#111827",
    fontSize: 17,
    fontWeight: "800",
  },
  adminMainButton: {
    backgroundColor: "#111827",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
  },
  adminMainButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },
  sectionTitle: {
    fontSize: 32,
    fontWeight: "900",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 16,
    color: "rgba(255,255,255,0.88)",
    textAlign: "center",
    marginBottom: 20,
  },
  routeCard: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 24,
    padding: 16,
    marginBottom: 16,
  },
  routeHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  routeTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#202432",
  },
  routeSubtext: {
    fontSize: 15,
    color: "#5C6170",
    marginTop: 6,
  },
  nextLouageText: {
    fontSize: 15,
    color: "#24346D",
    marginTop: 6,
    fontWeight: "700",
  },
  priceBadge: {
    backgroundColor: "#EAF5F7",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    marginLeft: 12,
  },
  priceBadgeText: {
    color: "#338EA0",
    fontSize: 20,
    fontWeight: "800",
  },
  tapHint: {
    marginTop: 12,
    color: "#6A7080",
    fontSize: 15,
    fontWeight: "600",
  },
  louagesList: {
    marginTop: 14,
  },
  louageCard: {
    backgroundColor: "#F3F4F8",
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
  },
  louageTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  louageName: {
    fontSize: 20,
    fontWeight: "800",
    color: "#222634",
  },
  orderText: {
    fontSize: 15,
    color: "#5E6475",
    marginTop: 4,
  },
  nextBadgeText: {
    fontSize: 14,
    color: "#1F7A5A",
    fontWeight: "800",
    marginTop: 6,
  },
  louageSeats: {
    fontSize: 18,
    fontWeight: "900",
  },
  seatsGreen: {
    color: "#12A567",
  },
  seatsOrange: {
    color: "#E8911F",
  },
  seatsRed: {
    color: "#D34F4F",
  },
  reserveButton: {
    marginTop: 12,
    backgroundColor: "#24346D",
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
  },
  reserveButtonDisabled: {
    backgroundColor: "#8E8E8E",
  },
  reserveButtonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "800",
  },
  formCard: {
    backgroundColor: "rgba(255,255,255,0.96)",
    borderRadius: 24,
    padding: 18,
  },
  label: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 8,
    marginTop: 8,
  },
  input: {
    backgroundColor: "#F3F4F6",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: "#111827",
    marginBottom: 4,
  },
  loginButton: {
    backgroundColor: "#24346D",
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 18,
  },
  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },
  helperText: {
    textAlign: "center",
    marginTop: 12,
    color: "#6B7280",
    fontSize: 13,
  },
  driverCard: {
    backgroundColor: "rgba(255,255,255,0.96)",
    borderRadius: 26,
    padding: 20,
  },
  driverName: {
    fontSize: 26,
    fontWeight: "900",
    color: "#1F2937",
    textAlign: "center",
    marginBottom: 18,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  rowLabel: {
    fontSize: 16,
    color: "#6B7280",
    fontWeight: "600",
  },
  rowValue: {
    fontSize: 16,
    color: "#111827",
    fontWeight: "800",
  },
  statusValue: {
    fontSize: 16,
    fontWeight: "900",
  },
  statusGreen: {
    color: "#16A34A",
  },
  statusOrange: {
    color: "#EA580C",
  },
  statusRed: {
    color: "#DC2626",
  },
  seatsBox: {
    backgroundColor: "#EEF2FF",
    borderRadius: 18,
    padding: 18,
    alignItems: "center",
    marginTop: 10,
    marginBottom: 18,
  },
  seatsTitle: {
    fontSize: 16,
    color: "#4B5563",
    marginBottom: 8,
  },
  seatsNumber: {
    fontSize: 34,
    fontWeight: "900",
    color: "#24346D",
  },
  buttonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  actionButton: {
    flex: 1,
    backgroundColor: "#24346D",
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: "center",
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: "#E5E7EB",
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#111827",
    fontSize: 16,
    fontWeight: "800",
  },
  selectList: {
    marginTop: 4,
  },
  selectItem: {
    backgroundColor: "#E5E7EB",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    marginBottom: 10,
  },
  selectItemActive: {
    backgroundColor: "#24346D",
  },
  selectItemText: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "700",
  },
  selectItemTextActive: {
    color: "#FFFFFF",
  },
  driverListItem: {
    backgroundColor: "#F3F4F8",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  driverListName: {
    fontSize: 18,
    fontWeight: "900",
    color: "#111827",
    marginBottom: 6,
  },
  driverListInfo: {
    fontSize: 14,
    color: "#4B5563",
    marginBottom: 2,
  },
  emptyLouageBox: {
    backgroundColor: "#F3F4F8",
    borderRadius: 16,
    padding: 14,
    marginTop: 8,
  },
  emptyLouageText: {
    color: "#4B5563",
    fontSize: 14,
    fontWeight: "600",
  },
  adminLouageCard: {
    backgroundColor: "#F3F4F8",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  adminLouageTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },
  adminBadge: {
    backgroundColor: "#EAF5F7",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  adminBadgeText: {
    color: "#338EA0",
    fontSize: 13,
    fontWeight: "800",
  },
  adminButtonsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 14,
  },
  smallActionButton: {
    backgroundColor: "#24346D",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  smallActionButtonDisabled: {
    backgroundColor: "#9CA3AF",
  },
  smallActionButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 13,
  },
  smallSecondaryButton: {
    backgroundColor: "#E5E7EB",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  smallSecondaryButtonText: {
    color: "#111827",
    fontWeight: "800",
    fontSize: 13,
  },
  smallDangerButton: {
    backgroundColor: "#111827",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  smallDangerButtonText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 13,
  },
});
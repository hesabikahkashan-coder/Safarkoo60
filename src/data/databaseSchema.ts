export interface DBColumn {
  name: string;
  type: string;
  nullable: boolean;
  defaultValue: string;
  isPrimary: boolean;
  isForeign: boolean;
  foreignTable?: string;
  foreignColumn?: string;
  indexes?: string[];
  description: string;
}

export interface DBIndex {
  name: string;
  columns: string[];
  isUnique: boolean;
  description: string;
}

export interface DBRelationship {
  type: 'One-to-One' | 'One-to-Many' | 'Many-to-One';
  fromColumn: string;
  toTable: string;
  toColumn: string;
  description: string;
}

export interface DBConstraint {
  name: string;
  type: 'PRIMARY KEY' | 'FOREIGN KEY' | 'UNIQUE' | 'CHECK' | 'INDEX';
  definition: string;
  description: string;
}

export interface DBTable {
  name: string;
  description: string;
  columns: DBColumn[];
  indexes: DBIndex[];
  relationships: DBRelationship[];
  constraints: DBConstraint[];
  ddl: string;
}

export const databaseSchema: DBTable[] = [
  {
    name: 'users',
    description: 'Central registry of all passenger identities linked with Afghan OTP phone numbers.',
    columns: [
      { name: 'id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'AUTO_INCREMENT', isPrimary: true, isForeign: false, indexes: [], description: 'Primary ID, optimized for 1 million+ scaling (supports larger integer spaces than standard INT)' },
      { name: 'phone_number', type: 'VARCHAR(20)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, indexes: ['unique_phone'], description: 'Full verified phone string (e.g. +93788123456) with unique login capabilities.' },
      { name: 'country_code', type: 'VARCHAR(5)', nullable: false, defaultValue: "'+93'", isPrimary: false, isForeign: false, indexes: [], description: 'Standard Afghanistan prefix' },
      { name: 'first_name', type: 'VARCHAR(50)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, indexes: [], description: 'Passenger first name' },
      { name: 'last_name', type: 'VARCHAR(50)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, indexes: [], description: 'Passenger last surname' },
      { name: 'avatar_url', type: 'VARCHAR(255)', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, indexes: [], description: 'S3/Cloudflare storage link to public photo' },
      { name: 'status', type: "ENUM('active', 'suspended', 'unverified')", nullable: false, defaultValue: "'unverified'", isPrimary: false, isForeign: false, indexes: ['idx_users_status'], description: 'State constraint protecting access boundaries' },
      { name: 'otp_verified_at', type: 'TIMESTAMP', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, indexes: [], description: 'SMS validation timestamp' },
      { name: 'created_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, indexes: [], description: 'Audit record' },
      { name: 'updated_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, indexes: [], description: 'Automatic trigger update' }
    ],
    indexes: [
      { name: 'uk_users_phone', columns: ['phone_number'], isUnique: true, description: 'Crucial for O(1) lightning-fast lookup during sign-in OTP dispatching.' },
      { name: 'idx_users_status', columns: ['status'], isUnique: false, description: 'Helps admins quickly query and filter suspended accounts in Kabul.' },
      { name: 'idx_users_created', columns: ['created_at'], isUnique: false, description: 'Supports system growth charting and onboarding metrics analysis.' }
    ],
    relationships: [
      { type: 'One-to-One', fromColumn: 'id', toTable: 'drivers', toColumn: 'user_id', description: 'Extends users table to hold specific driver attributes.' },
      { type: 'One-to-Many', fromColumn: 'id', toTable: 'trips', toColumn: 'passenger_id', description: 'Passenger initiates ride-hailing bookings.' },
      { type: 'One-to-One', fromColumn: 'id', toTable: 'wallets', toColumn: 'user_id', description: 'User auto-provisions a wallet.' },
      { type: 'One-to-Many', fromColumn: 'id', toTable: 'notifications', toColumn: 'user_id', description: 'System pushes personalized FCM alerts.' }
    ],
    constraints: [
      { name: 'pk_users_id', type: 'PRIMARY KEY', definition: 'PRIMARY KEY (id)', description: 'Sets id as clustered index root.' },
      { name: 'uk_phone', type: 'UNIQUE', definition: 'UNIQUE KEY (phone_number)', description: 'Prevents multiple profiles from sharing one SIM card.' }
    ],
    ddl: `CREATE TABLE \`users\` (
  \`id\` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`phone_number\` VARCHAR(20) NOT NULL,
  \`country_code\` VARCHAR(5) NOT NULL DEFAULT '+93',
  \`first_name\` VARCHAR(50) NOT NULL,
  \`last_name\` VARCHAR(50) NOT NULL,
  \`avatar_url\` VARCHAR(255) DEFAULT NULL,
  \`status\` ENUM('active', 'suspended', 'unverified') NOT NULL DEFAULT 'unverified',
  \`otp_verified_at\` TIMESTAMP NULL DEFAULT NULL,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY \`uk_users_phone\` (\`phone_number\`),
  KEY \`idx_users_status\` (\`status\`),
  KEY \`idx_users_created\` (\`created_at\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
  },
  {
    name: 'drivers',
    description: 'Qualified motorcycle pilots verified with Afghan Tazkira identity files.',
    columns: [
      { name: 'id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'AUTO_INCREMENT', isPrimary: true, isForeign: false, indexes: [], description: 'Primary driver ID used for booking matches' },
      { name: 'user_id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: true, foreignTable: 'users', foreignColumn: 'id', indexes: ['unique_user_id'], description: 'Extends users' },
      { name: 'tazkira_number', type: 'VARCHAR(50)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, indexes: ['unique_tazkira'], description: 'Afghan Paper/Electronic National Identity Card' },
      { name: 'tazkira_verified', type: 'TINYINT(1)', nullable: false, defaultValue: '0', isPrimary: false, isForeign: false, indexes: [], description: '1 if approved by admin dashboard' },
      { name: 'rating_avg', type: 'DECIMAL(3, 2)', nullable: false, defaultValue: '5.00', isPrimary: false, isForeign: false, indexes: [], description: 'Floating point average updated by rating events trigger.' },
      { name: 'status', type: "ENUM('offline', 'online', 'busy', 'suspended')", nullable: false, defaultValue: "'offline'", isPrimary: false, isForeign: false, indexes: ['idx_drivers_status'], description: 'Critical in-memory or query target status' },
      { name: 'last_latitude', type: 'DECIMAL(10, 8)', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, indexes: [], description: 'Pilot live tracking latitude coordinate' },
      { name: 'last_longitude', type: 'DECIMAL(11, 8)', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, indexes: [], description: 'Pilot live tracking longitude coordinate' },
      { name: 'last_active_at', type: 'TIMESTAMP', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, indexes: [], description: 'Used to filter dead websockets or zombie locations' },
      { name: 'created_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, indexes: [], description: 'Onboard date' },
      { name: 'updated_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, indexes: [], description: 'Updated automatically' }
    ],
    indexes: [
      { name: 'uk_drivers_user_id', columns: ['user_id'], isUnique: true, description: '1-to-1 strict relationship index.' },
      { name: 'uk_drivers_tazkira', columns: ['tazkira_number'], isUnique: true, description: 'Prevents duplicate ID registrations across riders.' },
      { name: 'idx_drivers_status_active', columns: ['status', 'last_active_at'], isUnique: false, description: 'Allows matching engines to query only active online pilots.' },
      { name: 'idx_drivers_geohash', columns: ['last_latitude', 'last_longitude'], isUnique: false, description: 'Standard b-tree compound coordinates index (supports bounding-box proximity math or spatial functions).' }
    ],
    relationships: [
      { type: 'Many-to-One', fromColumn: 'user_id', toTable: 'users', toColumn: 'id', description: 'Inherits basic profile fields (name, phone, avatar).' },
      { type: 'One-to-One', fromColumn: 'id', toTable: 'vehicles', toColumn: 'driver_id', description: 'Driver registers motorcycle details for passenger inspections.' },
      { type: 'One-to-Many', fromColumn: 'id', toTable: 'trips', toColumn: 'driver_id', description: 'Assigned driver pilots trips.' }
    ],
    constraints: [
      { name: 'fk_drivers_users', type: 'FOREIGN KEY', definition: 'FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE', description: 'Deletes driver record if user account deleted.' }
    ],
    ddl: `CREATE TABLE \`drivers\` (
  \`id\` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`user_id\` BIGINT UNSIGNED NOT NULL,
  \`tazkira_number\` VARCHAR(50) NOT NULL,
  \`tazkira_verified\` TINYINT(1) NOT NULL DEFAULT 0,
  \`rating_avg\` DECIMAL(3,2) NOT NULL DEFAULT 5.00,
  \`status\` ENUM('offline', 'online', 'busy', 'suspended') NOT NULL DEFAULT 'offline',
  \`last_latitude\` DECIMAL(10,8) DEFAULT NULL,
  \`last_longitude\` DECIMAL(11,8) DEFAULT NULL,
  \`last_active_at\` TIMESTAMP NULL DEFAULT NULL,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY \`uk_drivers_user_id\` (\`user_id\`),
  UNIQUE KEY \dots_tazkira (\`tazkira_number\`),
  KEY \`idx_drivers_status_active\` (\`status\`, \`last_active_at\`),
  KEY \`idx_drivers_geo\` (\`last_latitude\`, \`last_longitude\`),
  CONSTRAINT \`fk_drivers_users\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
  },
  {
    name: 'vehicles',
    description: 'Registry of verified motorcycles matching Kabul police plate regulations.',
    columns: [
      { name: 'id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'AUTO_INCREMENT', isPrimary: true, isForeign: false, indexes: [], description: 'Unique vehicle identifier' },
      { name: 'driver_id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: true, foreignTable: 'drivers', foreignColumn: 'id', indexes: ['unique_driver_id'], description: 'Driver owns this vehicle' },
      { name: 'plate_number', type: 'VARCHAR(20)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, indexes: ['unique_plate'], description: 'Licensed license plate (e.g., KBL-2918-PR)' },
      { name: 'make', type: 'VARCHAR(50)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, indexes: [], description: 'e.g. Pamir, Super Star, Honda' },
      { name: 'model', type: 'VARCHAR(50)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, indexes: [], description: 'Model identifier, e.g. 125cc' },
      { name: 'manufacture_year', type: 'YEAR', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, indexes: [], description: 'Four digit year' },
      { name: 'registration_card_url', type: 'VARCHAR(255)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, indexes: [], description: 'Reference photo of vehicle license registration card (Jawaz-e-Sair)' },
      { name: 'is_verified', type: 'TINYINT(1)', nullable: false, defaultValue: '0', isPrimary: false, isForeign: false, indexes: [], description: 'Approved by safety department audits' },
      { name: 'created_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, indexes: [], description: 'Registered date' },
      { name: 'updated_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, indexes: [], description: 'Updated automatically' }
    ],
    indexes: [
      { name: 'uk_vehicles_driver_id', columns: ['driver_id'], isUnique: true, description: 'Ensures one motor-pilot coordinates only one primary vehicle.' },
      { name: 'uk_vehicles_plate', columns: ['plate_number'], isUnique: true, description: 'Enforces regional anti-cloning traffic standards.' }
    ],
    relationships: [
      { type: 'Many-to-One', fromColumn: 'driver_id', toTable: 'drivers', toColumn: 'id', description: 'Assigned parent motor pilot.' },
      { type: 'One-to-Many', fromColumn: 'id', toTable: 'trips', toColumn: 'vehicle_id', description: 'Identifies which bike carried out the trip.' }
    ],
    constraints: [
      { name: 'fk_vehicles_drivers', type: 'FOREIGN KEY', definition: 'FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE CASCADE', description: 'Deletes vehicle profile on driver removal.' }
    ],
    ddl: `CREATE TABLE \`vehicles\` (
  \`id\` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`driver_id\` BIGINT UNSIGNED NOT NULL,
  \`plate_number\` VARCHAR(20) NOT NULL,
  \`make\` VARCHAR(50) NOT NULL,
  \`model\` VARCHAR(50) NOT NULL,
  \`manufacture_year\` YEAR NOT NULL,
  \`registration_card_url\` VARCHAR(255) NOT NULL,
  \`is_verified\` TINYINT(1) NOT NULL DEFAULT 0,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY \`uk_vehicles_driver_id\` (\`driver_id\`),
  UNIQUE KEY \`uk_vehicles_plate\` (\`plate_number\`),
  CONSTRAINT \`fk_vehicles_drivers\` FOREIGN KEY (\`driver_id\`) REFERENCES \`drivers\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
  },
  {
    name: 'trips',
    description: 'High-throughput ledger tracking city journeys. Crucial scalability optimization target.',
    columns: [
      { name: 'id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'AUTO_INCREMENT', isPrimary: true, isForeign: false, indexes: [], description: 'Trip ID, partitioned dynamically at higher scale levels' },
      { name: 'passenger_id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: true, foreignTable: 'users', foreignColumn: 'id', indexes: ['idx_trips_passenger'], description: 'Order initiator' },
      { name: 'driver_id', type: 'BIGINT UNSIGNED', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: true, foreignTable: 'drivers', foreignColumn: 'id', indexes: ['idx_trips_driver'], description: 'Assigned pilot carrying out trip' },
      { name: 'vehicle_id', type: 'BIGINT UNSIGNED', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: true, foreignTable: 'vehicles', foreignColumn: 'id', indexes: [], description: 'Vehicle used for ride' },
      { name: 'pickup_latitude', type: 'DECIMAL(10, 8)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, indexes: [], description: 'Start latitude' },
      { name: 'pickup_longitude', type: 'DECIMAL(11, 8)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, indexes: [], description: 'Start longitude' },
      { name: 'pickup_address', type: 'VARCHAR(255)', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, indexes: [], description: 'Human text, e.g. Shahr-e Naw Park' },
      { name: 'dropoff_latitude', type: 'DECIMAL(10, 8)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, indexes: [], description: 'Destination latitude' },
      { name: 'dropoff_longitude', type: 'DECIMAL(11, 8)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, indexes: [], description: 'Destination longitude' },
      { name: 'dropoff_address', type: 'VARCHAR(255)', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, indexes: [], description: 'Human text, e.g. Kabul University' },
      { name: 'actual_distance_km', type: 'DECIMAL(5, 2)', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, indexes: [], description: 'Actual road distance computed by driver tracker node' },
      { name: 'tariff_base_fare', type: 'DECIMAL(10, 2)', nullable: false, defaultValue: '0.00', isPrimary: false, isForeign: false, indexes: [], description: 'Base booking AFN ledger snapshot' },
      { name: 'tariff_distance_rate', type: 'DECIMAL(10, 2)', nullable: false, defaultValue: '0.00', isPrimary: false, isForeign: false, indexes: [], description: 'Per km rate snap' },
      { name: 'multiplier_surge', type: 'DECIMAL(3, 2)', nullable: false, defaultValue: '1.00', isPrimary: false, isForeign: false, indexes: [], description: 'Traffic/demand surge coefficient' },
      { name: 'estimated_fare', type: 'DECIMAL(10, 2)', nullable: false, defaultValue: '0.00', isPrimary: false, isForeign: false, indexes: [], description: 'Up-front client display quote' },
      { name: 'actual_fare', type: 'DECIMAL(10, 2)', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, indexes: [], description: 'Final settled cost' },
      { name: 'commission_amount', type: 'DECIMAL(10, 2)', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, indexes: [], description: 'Internal admin share captured (e.g. 15%)' },
      { name: 'created_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, indexes: ['idx_trips_created_at'], description: 'Creation date' },
      { name: 'updated_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, indexes: [], description: 'Updated automatically' }
    ],
    indexes: [
      { name: 'idx_trips_passenger', columns: ['passenger_id'], isUnique: false, description: 'Speeds up passenger flight historic receipts search.' },
      { name: 'idx_trips_driver', columns: ['driver_id'], isUnique: false, description: 'Speeds up driver earnings ledger query pipelines.' },
      { name: 'idx_trips_created_at', columns: ['created_at'], isUnique: false, description: 'Enables quick search by date range & partitioning strategies.' },
      { name: 'idx_trips_comp_match', columns: ['driver_id', 'created_at'], isUnique: false, description: 'Composite index targeting speedups for active daily schedules of drivers.' }
    ],
    relationships: [
      { type: 'Many-to-One', fromColumn: 'passenger_id', toTable: 'users', toColumn: 'id', description: 'Passenger booking this trip' },
      { type: 'Many-to-One', fromColumn: 'driver_id', toTable: 'drivers', toColumn: 'id', description: 'Assigned pilot on service' },
      { type: 'Many-to-One', fromColumn: 'vehicle_id', toTable: 'vehicles', toColumn: 'id', description: 'Bike assigned to passenger' },
      { type: 'One-to-Many', fromColumn: 'id', toTable: 'trip_status', toColumn: 'trip_id', description: 'Audits lifecycle transitions of trip.' },
      { type: 'One-to-One', fromColumn: 'id', toTable: 'payments', toColumn: 'trip_id', description: 'Every ride ends with payment records.' },
      { type: 'One-to-One', fromColumn: 'id', toTable: 'ratings', toColumn: 'trip_id', description: 'Optional feedback score lock.' },
      { type: 'One-to-One', fromColumn: 'id', toTable: 'commissions', toColumn: 'trip_id', description: 'Commission audit record.' }
    ],
    constraints: [
      { name: 'fk_trips_passenger', type: 'FOREIGN KEY', definition: 'FOREIGN KEY (passenger_id) REFERENCES users(id) ON DELETE RESTRICT', description: 'Restricts user deletion if they have historical trips.' },
      { name: 'fk_trips_driver', type: 'FOREIGN KEY', definition: 'FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE RESTRICT', description: 'Protects historical financial audits of trip earnings.' }
    ],
    ddl: `CREATE TABLE \`trips\` (
  \`id\` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`passenger_id\` BIGINT UNSIGNED NOT NULL,
  \`driver_id\` BIGINT UNSIGNED DEFAULT NULL,
  \`vehicle_id\` BIGINT UNSIGNED DEFAULT NULL,
  \`pickup_latitude\` DECIMAL(10,8) NOT NULL,
  \`pickup_longitude\` DECIMAL(11,8) NOT NULL,
  \`pickup_address\` VARCHAR(255) DEFAULT NULL,
  \`dropoff_latitude\` DECIMAL(10,8) NOT NULL,
  \`dropoff_longitude\` DECIMAL(11,8) NOT NULL,
  \`dropoff_address\` VARCHAR(255) DEFAULT NULL,
  \`actual_distance_km\` DECIMAL(5,2) DEFAULT NULL,
  \`tariff_base_fare\` DECIMAL(10,2) NOT NULL DEFAULT '0.00',
  \`tariff_distance_rate\` DECIMAL(10,2) NOT NULL DEFAULT '0.00',
  \`multiplier_surge\` DECIMAL(3,2) NOT NULL DEFAULT '1.00',
  \`estimated_fare\` DECIMAL(10,2) NOT NULL DEFAULT '0.00',
  \`actual_fare\` DECIMAL(10,2) DEFAULT NULL,
  \`commission_amount\` DECIMAL(10,2) DEFAULT NULL,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY \`idx_trips_passenger\` (\`passenger_id\`),
  KEY \`idx_trips_driver\` (\`driver_id\`),
  KEY \`idx_trips_created_at\` (\`created_at\`),
  CONSTRAINT \`fk_trips_passenger\` FOREIGN KEY (\`passenger_id\`) REFERENCES \`users\` (\`id\`),
  CONSTRAINT \`fk_trips_driver\` FOREIGN KEY (\`driver_id\`) REFERENCES \`drivers\` (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
  },
  {
    name: 'trip_status',
    description: 'Dynamic event trace log detailing ride state transitions for system forensic audits.',
    columns: [
      { name: 'id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'AUTO_INCREMENT', isPrimary: true, isForeign: false, indexes: [], description: 'Audit record serial ID' },
      { name: 'trip_id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: true, foreignTable: 'trips', foreignColumn: 'id', indexes: ['idx_status_trip_id'], description: 'Assigned parent active ticket ID' },
      { name: 'status', type: "ENUM('requested', 'assigned', 'arrived', 'ongoing', 'completed', 'cancelled_by_passenger', 'cancelled_by_driver')", nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, indexes: [], description: 'The discrete state transition target' },
      { name: 'latitude', type: 'DECIMAL(10, 8)', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, indexes: [], description: 'Location where status transition occurred' },
      { name: 'longitude', type: 'DECIMAL(11, 8)', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, indexes: [], description: 'Location where status transition occurred' },
      { name: 'remarks', type: 'VARCHAR(255)', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, indexes: [], description: 'Reason for cancellation or special alerts' },
      { name: 'created_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, indexes: ['idx_status_created'], description: 'Exact millisecond epoch time of status transition trigger' }
    ],
    indexes: [
      { name: 'idx_trip_status_trip', columns: ['trip_id', 'created_at'], isUnique: false, description: 'Crucial for rendering chronological trip progress feeds with sub-second performance.' },
      { name: 'idx_trip_status_created', columns: ['created_at'], isUnique: false, description: 'Utilized for analytic metrics of transition latency.' }
    ],
    relationships: [
      { type: 'Many-to-One', fromColumn: 'trip_id', toTable: 'trips', toColumn: 'id', description: 'Logs parent trip chronological events.' }
    ],
    constraints: [
      { name: 'fk_status_trips', type: 'FOREIGN KEY', definition: 'FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE', description: 'Deletes trace ledger on trip record delete.' }
    ],
    ddl: `CREATE TABLE \`trip_status\` (
  \`id\` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`trip_id\` BIGINT UNSIGNED NOT NULL,
  \`status\` ENUM('requested', 'assigned', 'arrived', 'ongoing', 'completed', 'cancelled_by_passenger', 'cancelled_by_driver') NOT NULL,
  \`latitude\` DECIMAL(10,8) DEFAULT NULL,
  \`longitude\` DECIMAL(11,8) DEFAULT NULL,
  \`remarks\` VARCHAR(255) DEFAULT NULL,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY \`idx_trip_status_trip\` (\`trip_id\`, \`created_at\`),
  KEY \`idx_trip_status_created\` (\`created_at\`),
  CONSTRAINT \`fk_status_trips\` FOREIGN KEY (\`trip_id\`) REFERENCES \`trips\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
  },
  {
    name: 'wallets',
    description: 'System-wide currency balances storing passenger credits or driver earnings.',
    columns: [
      { name: 'id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'AUTO_INCREMENT', isPrimary: true, isForeign: false, indexes: [], description: 'Wallet ID identifier' },
      { name: 'user_id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: true, foreignTable: 'users', foreignColumn: 'id', indexes: ['unique_user_wallet'], description: 'Extends users' },
      { name: 'currency', type: 'VARCHAR(3)', nullable: false, defaultValue: "'AFN'", isPrimary: false, isForeign: false, indexes: [], description: 'Standard currency ISO code (AFN for Afghanis)' },
      { name: 'balance', type: 'DECIMAL(12, 2)', nullable: false, defaultValue: '0.00', isPrimary: false, isForeign: false, indexes: [], description: 'Precise decimal value to prevent floating point roundoff errors.' },
      { name: 'status', type: "ENUM('active', 'frozen', 'closed')", nullable: false, defaultValue: "'active'", isPrimary: false, isForeign: false, indexes: [], description: 'Safety guard to lock balances on security locks.' },
      { name: 'created_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, indexes: [], description: 'Onboard date' },
      { name: 'updated_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, indexes: [], description: 'Last balance change trigger' }
    ],
    indexes: [
      { name: 'uk_wallets_user_id', columns: ['user_id'], isUnique: true, description: '1-to-1 relationship index for user balances.' }
    ],
    relationships: [
      { type: 'Many-to-One', fromColumn: 'user_id', toTable: 'users', toColumn: 'id', description: 'Wallet owner profile details' },
      { type: 'One-to-Many', fromColumn: 'id', toTable: 'transactions', toColumn: 'wallet_id', description: 'Detailed account statement ledger' }
    ],
    constraints: [
      { name: 'fk_wallets_users', type: 'FOREIGN KEY', definition: 'FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE', description: 'Cascade deletes wallet files if profile deleted.' },
      { name: 'chk_wallets_balance', type: 'CHECK', definition: 'CHECK (balance >= -500.00)', description: 'Prevents accounts exceeding maximum system negative credit defaults.' }
    ],
    ddl: `CREATE TABLE \`wallets\` (
  \`id\` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`user_id\` BIGINT UNSIGNED NOT NULL,
  \`currency\` VARCHAR(3) NOT NULL DEFAULT 'AFN',
  \`balance\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  \`status\` ENUM('active', 'frozen', 'closed') NOT NULL DEFAULT 'active',
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY \`uk_wallets_user_id\` (\`user_id\`),
  CONSTRAINT \`fk_wallets_users\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE,
  CONSTRAINT \`chk_wallets_balance\` CHECK (\`balance\` >= -500.00)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
  },
  {
    name: 'transactions',
    description: 'Double-entry bookkeeping record showing exact debit and credit audit logs.',
    columns: [
      { name: 'id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'AUTO_INCREMENT', isPrimary: true, isForeign: false, indexes: [], description: 'Transaction ID' },
      { name: 'wallet_id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: true, foreignTable: 'wallets', foreignColumn: 'id', indexes: ['idx_trans_wallet'], description: 'Destination statement' },
      { name: 'type', type: "ENUM('deposit', 'withdrawal', 'ride_fare', 'ride_earnings', 'commission_deduction', 'bonus', 'refund')", nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, indexes: [], description: 'Transaction type category' },
      { name: 'amount', type: 'DECIMAL(12, 2)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, indexes: [], description: 'Precise transaction change value (+/-)' },
      { name: 'balance_after', type: 'DECIMAL(12, 2)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, indexes: [], description: 'Snapshot balance after transaction execution, mandatory for absolute integrity auditing.' },
      { name: 'reference_id', type: 'BIGINT UNSIGNED', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, indexes: ['idx_trans_reference'], description: 'Polymorphic target ID depending on type' },
      { name: 'reference_type', type: 'VARCHAR(50)', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, indexes: [], description: 'Table class lookup (e.g. trips, payments)' },
      { name: 'description', type: 'TEXT', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, indexes: [], description: 'Readable contextual details' },
      { name: 'created_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, indexes: [], description: 'Transaction timestamp' }
    ],
    indexes: [
      { name: 'idx_trans_wallet_created', columns: ['wallet_id', 'created_at'], isUnique: false, description: 'Extremely critical for high speed ledger rendering (statement history timelines).' },
      { name: 'idx_trans_reference', columns: ['reference_type', 'reference_id'], isUnique: false, description: 'Composite index mapping polymorphic logs speedups.' }
    ],
    relationships: [
      { type: 'Many-to-One', fromColumn: 'wallet_id', toTable: 'wallets', toColumn: 'id', description: 'Alters parent balance targets.' },
      { type: 'One-to-Many', fromColumn: 'id', toTable: 'payments', toColumn: 'transaction_id', description: 'Tracks payment transaction trace.' }
    ],
    constraints: [
      { name: 'fk_transactions_wallets', type: 'FOREIGN KEY', definition: 'FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE RESTRICT', description: 'Restricts deleting wallet logs preserving state tax archives.' }
    ],
    ddl: `CREATE TABLE \`transactions\` (
  \`id\` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`wallet_id\` BIGINT UNSIGNED NOT NULL,
  \`type\` ENUM('deposit', 'withdrawal', 'ride_fare', 'ride_earnings', 'commission_deduction', 'bonus', 'refund') NOT NULL,
  \`amount\` DECIMAL(12,2) NOT NULL,
  \`balance_after\` DECIMAL(12,2) NOT NULL,
  \`reference_id\` BIGINT UNSIGNED DEFAULT NULL,
  \`reference_type\` VARCHAR(50) DEFAULT NULL,
  \`description\` TEXT DEFAULT NULL,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY \`idx_trans_wallet_created\` (\`wallet_id\`, \`created_at\`),
  KEY \`idx_trans_reference\` (\`reference_type\`, \`reference_id\`),
  CONSTRAINT \`fk_transactions_wallets\` FOREIGN KEY (\`wallet_id\`) REFERENCES \`wallets\` (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
  },
  {
    name: 'payments',
    description: 'Ledger detailing cash settlements or mobile funds transfer channels.',
    columns: [
      { name: 'id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'AUTO_INCREMENT', isPrimary: true, isForeign: false, indexes: [], description: 'Payment ID' },
      { name: 'trip_id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: true, foreignTable: 'trips', foreignColumn: 'id', indexes: ['unique_payment_trip'], description: 'Mapped ride' },
      { name: 'payer_id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: true, foreignTable: 'users', foreignColumn: 'id', indexes: ['idx_payments_payer'], description: 'Sender profile' },
      { name: 'payee_id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: true, foreignTable: 'users', foreignColumn: 'id', indexes: [], description: 'Receiver profile' },
      { name: 'payment_method', type: "ENUM('cash', 'wallet', 'esaj', 'm_paisa')", nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, indexes: [], description: 'Standard Afghan payment modalities (Cash vs Local mobile platforms)' },
      { name: 'amount', type: 'DECIMAL(10, 2)', nullable: false, defaultValue: '0.00', isPrimary: false, isForeign: false, indexes: [], description: 'Settlement amount in AFN' },
      { name: 'status', type: "ENUM('pending', 'completed', 'failed', 'refunded')", nullable: false, defaultValue: "'pending'", isPrimary: false, isForeign: false, indexes: ['idx_payments_status'], description: 'State lock' },
      { name: 'transaction_id', type: 'BIGINT UNSIGNED', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: true, foreignTable: 'transactions', foreignColumn: 'id', indexes: [], description: 'Cross links ledger record if custom digital wallet was utilized.' },
      { name: 'created_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, indexes: [], description: 'Execution moment' },
      { name: 'updated_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, indexes: [], description: 'Updated automatically' }
    ],
    indexes: [
      { name: 'uk_payments_trip_id', columns: ['trip_id'], isUnique: true, description: '1-to-1 lock preventing double payments on same trip.' },
      { name: 'idx_payments_payer', columns: ['payer_id'], isUnique: false, description: 'Queries passenger payment behaviors.' },
      { name: 'idx_payments_status', columns: ['status'], isUnique: false, description: 'Speeds up reconciling cycles.' }
    ],
    relationships: [
      { type: 'Many-to-One', fromColumn: 'trip_id', toTable: 'trips', toColumn: 'id', description: 'The booking reference.' },
      { type: 'Many-to-One', fromColumn: 'payer_id', toTable: 'users', toColumn: 'id', description: 'Passenger profile.' },
      { type: 'Many-to-One', fromColumn: 'payee_id', toTable: 'users', toColumn: 'id', description: 'Assigned pilot profile.' },
      { type: 'Many-to-One', fromColumn: 'transaction_id', toTable: 'transactions', toColumn: 'id', description: 'Internal ledger verification trail.' }
    ],
    constraints: [
      { name: 'fk_payments_trips', type: 'FOREIGN KEY', definition: 'FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE RESTRICT', description: 'Safeguards financial history tracking.' },
      { name: 'fk_payments_payer', type: 'FOREIGN KEY', definition: 'FOREIGN KEY (payer_id) REFERENCES users(id) ON DELETE RESTRICT', description: 'Protects user records during finance query audits.' }
    ],
    ddl: `CREATE TABLE \`payments\` (
  \`id\` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`trip_id\` BIGINT UNSIGNED NOT NULL,
  \`payer_id\` BIGINT UNSIGNED NOT NULL,
  \`payee_id\` BIGINT UNSIGNED NOT NULL,
  \`payment_method\` ENUM('cash', 'wallet', 'esaj', 'm_paisa') NOT NULL,
  \`amount\` DECIMAL(10,2) NOT NULL DEFAULT '0.00',
  \`status\` ENUM('pending', 'completed', 'failed', 'refunded') NOT NULL DEFAULT 'pending',
  \`transaction_id\` BIGINT UNSIGNED DEFAULT NULL,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY \`uk_payments_trip_id\` (\`trip_id\`),
  KEY \`idx_payments_payer\` (\`payer_id\`),
  KEY \`idx_payments_status\` (\`status\`),
  CONSTRAINT \`fk_payments_trips\` FOREIGN KEY (\`trip_id\`) REFERENCES \`trips\` (\`id\`),
  CONSTRAINT \`fk_payments_payer\` FOREIGN KEY (\`payer_id\`) REFERENCES \`users\` (\`id\`),
  CONSTRAINT \`fk_payments_transaction\` FOREIGN KEY (\`transaction_id\`) REFERENCES \`transactions\` (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
  },
  {
    name: 'ratings',
    description: 'Bilateral reviews ensuring security and decorum within the SafarKo community.',
    columns: [
      { name: 'id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'AUTO_INCREMENT', isPrimary: true, isForeign: false, description: 'Rating serial identifier' },
      { name: 'trip_id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: true, foreignTable: 'trips', foreignColumn: 'id', description: 'Context ticket resource' },
      { name: 'rater_id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: true, foreignTable: 'users', foreignColumn: 'id', description: 'Review author' },
      { name: 'ratee_id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: true, foreignTable: 'users', foreignColumn: 'id', description: 'Review recipient' },
      { name: 'role', type: "ENUM('passenger_to_driver', 'driver_to_passenger')", nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, description: 'Review directionality' },
      { name: 'score', type: 'TINYINT UNSIGNED', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, description: 'Integer scale (1 to 5 stars)' },
      { name: 'feedback_comment', type: 'TEXT', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, description: 'Option review text' },
      { name: 'created_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, description: 'Rating timestamp' }
    ],
    indexes: [
      { name: 'uk_ratings_trip_role', columns: ['trip_id', 'role'], isUnique: true, description: 'Enforces that a single participant only submits one review per completed trip.' },
      { name: 'idx_ratings_ratee_score', columns: ['ratee_id', 'score'], isUnique: false, description: 'Speeds up calculating aggregate driver/passenger averages.' }
    ],
    relationships: [
      { type: 'Many-to-One', fromColumn: 'trip_id', toTable: 'trips', toColumn: 'id', description: 'Parent ride.' },
      { type: 'Many-to-One', fromColumn: 'rater_id', toTable: 'users', toColumn: 'id', description: 'Author.' },
      { type: 'Many-to-One', fromColumn: 'ratee_id', toTable: 'users', toColumn: 'id', description: 'Target.' }
    ],
    constraints: [
      { name: 'chk_ratings_score', type: 'CHECK', definition: 'CHECK (score BETWEEN 1 AND 5)', description: 'Restricts score between acceptable bounds.' }
    ],
    ddl: `CREATE TABLE \`ratings\` (
  \`id\` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`trip_id\` BIGINT UNSIGNED NOT NULL,
  \`rater_id\` BIGINT UNSIGNED NOT NULL,
  \`ratee_id\` BIGINT UNSIGNED NOT NULL,
  \`role\` ENUM('passenger_to_driver', 'driver_to_passenger') NOT NULL,
  \`score\` TINYINT UNSIGNED NOT NULL,
  \`feedback_comment\` TEXT DEFAULT NULL,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY \`uk_ratings_trip_role\` (\`trip_id\`, \`role\`),
  KEY \`idx_ratings_ratee_score\` (\`ratee_id\`, \`score\`),
  CONSTRAINT \`fk_ratings_trips\` FOREIGN KEY (\`trip_id\`) REFERENCES \`trips\` (\`id\`) ON DELETE CASCADE,
  CONSTRAINT \`chk_ratings_score\` CHECK (\`score\` BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
  },
  {
    name: 'notifications',
    description: 'System notification logs backing the real-time Firebase FCM broker.',
    columns: [
      { name: 'id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'AUTO_INCREMENT', isPrimary: true, isForeign: false, description: 'Log serial ID' },
      { name: 'user_id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: true, foreignTable: 'users', foreignColumn: 'id', description: 'Target recipient' },
      { name: 'type', type: 'VARCHAR(50)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, description: 'Category (bonus, security, state_change)' },
      { name: 'title', type: 'VARCHAR(255)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, description: 'Notification headline' },
      { name: 'body', type: 'TEXT', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, description: 'Alert message content' },
      { name: 'data_json', type: 'JSON', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, description: 'Custom payloads parsed inside the Flutter client terminal' },
      { name: 'is_read', type: 'TINYINT(1)', nullable: false, defaultValue: '0', isPrimary: false, isForeign: false, description: 'Is read status' },
      { name: 'read_at', type: 'TIMESTAMP', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, description: 'Mark Timestamp' },
      { name: 'created_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, description: 'Push execution moment' }
    ],
    indexes: [
      { name: 'idx_notifications_user_unread', columns: ['user_id', 'is_read'], isUnique: false, description: 'Optimizes returning badge indicators (unread count pipelines).' }
    ],
    relationships: [
      { type: 'Many-to-One', fromColumn: 'user_id', toTable: 'users', toColumn: 'id', description: 'Receiver details.' }
    ],
    constraints: [
      { name: 'fk_notifications_users', type: 'FOREIGN KEY', definition: 'FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE', description: 'Deletes notifications history if user is expunged.' }
    ],
    ddl: `CREATE TABLE \`notifications\` (
  \`id\` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`user_id\` BIGINT UNSIGNED NOT NULL,
  \`type\` VARCHAR(50) NOT NULL,
  \`title\` VARCHAR(255) NOT NULL,
  \`body\` TEXT NOT NULL,
  \`data_json\` JSON DEFAULT NULL,
  \`is_read\` TINYINT(1) NOT NULL DEFAULT 0,
  \`read_at\` TIMESTAMP NULL DEFAULT NULL,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY \`idx_notifications_user_unread\` (\`user_id\`, \`is_read\`),
  CONSTRAINT \`fk_notifications_users\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
  },
  {
    name: 'emergency_contacts',
    description: 'Critical contact nodes alerted for SOS triggers.',
    columns: [
      { name: 'id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'AUTO_INCREMENT', isPrimary: true, isForeign: false, description: 'Primary locator' },
      { name: 'user_id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: true, foreignTable: 'users', foreignColumn: 'id', description: 'SOS Owner' },
      { name: 'contact_name', type: 'VARCHAR(100)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, description: 'Relative name' },
      { name: 'contact_phone', type: 'VARCHAR(20)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, description: 'Valid SIM number' },
      { name: 'relationship', type: 'VARCHAR(50)', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, description: 'e.g. Brother, Spouse' },
      { name: 'is_active', type: 'TINYINT(1)', nullable: false, defaultValue: '1', isPrimary: false, isForeign: false, description: 'Used to filter offline numbers' },
      { name: 'created_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, description: 'Onboard audit' }
    ],
    indexes: [
      { name: 'idx_emergency_user', columns: ['user_id'], isUnique: false, description: 'Allows SOS dispatchers to parse matching phone channels fast.' }
    ],
    relationships: [
      { type: 'Many-to-One', fromColumn: 'user_id', toTable: 'users', toColumn: 'id', description: 'Emergency requester' }
    ],
    constraints: [
      { name: 'fk_emergency_users', type: 'FOREIGN KEY', definition: 'FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE', description: 'Deletes linkages if parent user requests data wipeout.' }
    ],
    ddl: `CREATE TABLE \`emergency_contacts\` (
  \`id\` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`user_id\` BIGINT UNSIGNED NOT NULL,
  \`contact_name\` VARCHAR(100) NOT NULL,
  \`contact_phone\` VARCHAR(20) NOT NULL,
  \`relationship\` VARCHAR(50) DEFAULT NULL,
  \`is_active\` TINYINT(1) NOT NULL DEFAULT 1,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY \`idx_emergency_user\` (\`user_id\`),
  CONSTRAINT \`fk_emergency_users\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
  },
  {
    name: 'support_tickets',
    description: 'Support requests containing tickets raised by drivers or customers.',
    columns: [
      { name: 'id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'AUTO_INCREMENT', isPrimary: true, isForeign: false, description: 'Unique ticket ID' },
      { name: 'user_id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: true, foreignTable: 'users', foreignColumn: 'id', description: 'Filer reference' },
      { name: 'subject', type: 'VARCHAR(255)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, description: 'Headline summary' },
      { name: 'description', type: 'TEXT', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, description: 'Detailed issue description' },
      { name: 'category', type: "ENUM('ride_issue', 'billing_issue', 'app_crash', 'driver_behavior', 'other')", nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, description: 'Ticket category classification' },
      { name: 'priority', type: "ENUM('low', 'medium', 'high', 'critical')", nullable: false, defaultValue: "'medium'", isPrimary: false, isForeign: false, description: 'SLA priority level' },
      { name: 'status', type: "ENUM('open', 'assigned', 'investigating', 'resolved', 'closed')", nullable: false, defaultValue: "'open'", isPrimary: false, isForeign: false, description: 'Lifecycle state of support file' },
      { name: 'assigned_agent_id', type: 'BIGINT UNSIGNED', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, description: 'Assigned system moderator' },
      { name: 'created_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, description: 'Created date' },
      { name: 'updated_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, description: 'Metadata adjustment audit' }
    ],
    indexes: [
      { name: 'idx_tickets_user', columns: ['user_id'], isUnique: false, description: 'Queries filer files.' },
      { name: 'idx_tickets_status_priority', columns: ['status', 'priority'], isUnique: false, description: 'Allows support leads to target open urgent issues in real-time CRM views.' }
    ],
    relationships: [
      { type: 'Many-to-One', fromColumn: 'user_id', toTable: 'users', toColumn: 'id', description: 'Requester user profile context.' }
    ],
    constraints: [
      { name: 'fk_tickets_users', type: 'FOREIGN KEY', definition: 'FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE', description: 'Maintains records constraints.' }
    ],
    ddl: `CREATE TABLE \`support_tickets\` (
  \`id\` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`user_id\` BIGINT UNSIGNED NOT NULL,
  \`subject\` VARCHAR(255) NOT NULL,
  \`description\` TEXT NOT NULL,
  \`category\` ENUM('ride_issue', 'billing_issue', 'app_crash', 'driver_behavior', 'other') NOT NULL,
  \`priority\` ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium',
  \`status\` ENUM('open', 'assigned', 'investigating', 'resolved', 'closed') NOT NULL DEFAULT 'open',
  \`assigned_agent_id\` BIGINT UNSIGNED DEFAULT NULL,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY \`idx_tickets_user\` (\`user_id\`),
  KEY \`idx_tickets_status_priority\` (\`status\`, \`priority\`),
  CONSTRAINT \`fk_tickets_users\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
  },
  {
    name: 'settings',
    description: 'Dynamic platform rules configuration parameters governing fare multipliers globally.',
    columns: [
      { name: 'id', type: 'INT UNSIGNED', nullable: false, defaultValue: 'AUTO_INCREMENT', isPrimary: true, isForeign: false, description: 'Primary ID' },
      { name: 'setting_key', type: 'VARCHAR(100)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, description: 'Dynamic key reference (e.g. base_fare_afn)' },
      { name: 'setting_value', type: 'VARCHAR(255)', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: false, description: 'Value parameter' },
      { name: 'value_type', type: "ENUM('string', 'integer', 'decimal', 'boolean')", nullable: false, defaultValue: "'string'", isPrimary: false, isForeign: false, description: 'Defines parsing target cast' },
      { name: 'description', type: 'VARCHAR(255)', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, description: 'Operational description' },
      { name: 'updated_by', type: 'BIGINT UNSIGNED', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, description: 'Target admin user trace metadata' },
      { name: 'updated_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, description: 'Timestamp' }
    ],
    indexes: [
      { name: 'uk_settings_key', columns: ['setting_key'], isUnique: true, description: 'Enforces setting keys unique limits.' }
    ],
    relationships: [],
    constraints: [],
    ddl: `CREATE TABLE \`settings\` (
  \`id\` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`setting_key\` VARCHAR(100) NOT NULL,
  \`setting_value\` VARCHAR(255) NOT NULL,
  \`value_type\` ENUM('string', 'integer', 'decimal', 'boolean') NOT NULL DEFAULT 'string',
  \`description\` VARCHAR(255) DEFAULT NULL,
  \`updated_by\` BIGINT UNSIGNED DEFAULT NULL,
  \`updated_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY \`uk_settings_key\` (\`setting_key\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
  },
  {
    name: 'commissions',
    description: 'Internal financial audit ledger displaying system share calculations.',
    columns: [
      { name: 'id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'AUTO_INCREMENT', isPrimary: true, isForeign: false, description: 'Primary key serial id' },
      { name: 'trip_id', type: 'BIGINT UNSIGNED', nullable: false, defaultValue: 'None', isPrimary: false, isForeign: true, foreignTable: 'trips', foreignColumn: 'id', description: 'Assigned completed trip ticket' },
      { name: 'total_trip_fare', type: 'DECIMAL(10, 2)', nullable: false, defaultValue: '0.00', isPrimary: false, isForeign: false, description: 'Total paid ticket price snapshot' },
      { name: 'commission_percentage', type: 'DECIMAL(5, 2)', nullable: false, defaultValue: '0.00', isPrimary: false, isForeign: false, description: 'Percentage parameter active during trip calculations' },
      { name: 'collected_rate', type: 'DECIMAL(10, 2)', nullable: false, defaultValue: '0.00', isPrimary: false, isForeign: false, description: 'Captured amount in national Afghan Currency (revenue)' },
      { name: 'driver_payout_amount', type: 'DECIMAL(10, 2)', nullable: false, defaultValue: '0.00', isPrimary: false, isForeign: false, description: 'Total payout remaining for driver balances' },
      { name: 'settlement_status', type: "ENUM('pending', 'settled', 'disputed')", nullable: false, defaultValue: "'pending'", isPrimary: false, isForeign: false, description: 'Indicates status within financial cycle' },
      { name: 'settled_at', type: 'TIMESTAMP', nullable: true, defaultValue: 'NULL', isPrimary: false, isForeign: false, description: 'Timestamp when driver payout settled' },
      { name: 'created_at', type: 'TIMESTAMP', nullable: false, defaultValue: 'CURRENT_TIMESTAMP', isPrimary: false, isForeign: false, description: 'Creation date' }
    ],
    indexes: [
      { name: 'uk_commissions_trip_id', columns: ['trip_id'], isUnique: true, description: '1-to-1 relationship limit per trip.' },
      { name: 'idx_commissions_status', columns: ['settlement_status'], isUnique: false, description: 'Targets unpaid or disputed commission records.' }
    ],
    relationships: [
      { type: 'Many-to-One', fromColumn: 'trip_id', toTable: 'trips', toColumn: 'id', description: 'Source ride reference.' }
    ],
    constraints: [
      { name: 'fk_commissions_trips', type: 'FOREIGN KEY', definition: 'FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE RESTRICT', description: 'Locks deleting referencer.' }
    ],
    ddl: `CREATE TABLE \`commissions\` (
  \`id\` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  \`trip_id\` BIGINT UNSIGNED NOT NULL,
  \`total_trip_fare\` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  \`commission_percentage\` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  \`collected_rate\` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  \`driver_payout_amount\` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  \`settlement_status\` ENUM('pending', 'settled', 'disputed') NOT NULL DEFAULT 'pending',
  \`settled_at\` TIMESTAMP NULL DEFAULT NULL,
  \`created_at\` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY \`uk_commissions_trip_id\` (\`trip_id\`),
  KEY \`idx_commissions_status\` (\`settlement_status\`),
  CONSTRAINT \`fk_commissions_trips\` FOREIGN KEY (\`trip_id\`) REFERENCES \`trips\` (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`
  }
];

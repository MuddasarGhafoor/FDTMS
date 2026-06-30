-- =============================================
-- PostgreSQL Schema for FDTMS (Neon DB)
-- All tables and columns in lowercase as per your updated code
-- =============================================

CREATE TABLE person (
    id SERIAL PRIMARY KEY,

    fname VARCHAR(50) NOT NULL,
    lname VARCHAR(50) NULL,

    cnic VARCHAR(15) NOT NULL UNIQUE,

    gender VARCHAR(10) NOT NULL
        CHECK (gender IN ('Male','Female','Other')),

    phone VARCHAR(20) NULL,
    email VARCHAR(100) NULL UNIQUE,

    address VARCHAR(255) NULL,
    street VARCHAR(100) NULL,
    city VARCHAR(50) NULL,

    role VARCHAR(20) NOT NULL
        CHECK (role IN ('Victim','Staff','Provider','Admin')),

    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,

    createdat TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. ADMIN
CREATE TABLE admin (
    id SERIAL PRIMARY KEY,
    person_id INTEGER NOT NULL UNIQUE,

    FOREIGN KEY (person_id) REFERENCES person(id) ON DELETE CASCADE
);

-- 3. STAFF
CREATE TABLE staff (
    id SERIAL PRIMARY KEY,
    person_id INTEGER NOT NULL UNIQUE,

    department VARCHAR(50) NULL,

    status VARCHAR(20) NOT NULL
        CHECK (status IN ('Active','Inactive'))
        DEFAULT 'Active',

    FOREIGN KEY (person_id) REFERENCES person(id) ON DELETE CASCADE
);

-- 4. PROVIDER
CREATE TABLE provider (
    id SERIAL PRIMARY KEY,
    person_id INTEGER NOT NULL UNIQUE,

    org_name VARCHAR(100) NOT NULL,
    org_type VARCHAR(20) NOT NULL
        CHECK (org_type IN ('Govt','Non-Govt')),

    phone VARCHAR(20) NULL,
    email VARCHAR(100) NULL,
    address VARCHAR(255) NULL,

    status VARCHAR(20) NOT NULL
        CHECK (status IN ('Pending','Approved','Inactive','Rejected'))
        DEFAULT 'Pending',

    FOREIGN KEY (person_id) REFERENCES person(id) ON DELETE CASCADE
);

-- 5. VICTIM
CREATE TABLE victim (
    id SERIAL PRIMARY KEY,
    person_id INTEGER NOT NULL UNIQUE,

    family_members INTEGER NOT NULL
        CHECK (family_members >= 0),

    registered_by INTEGER NULL,
    damage_level VARCHAR(10) NOT NULL
        CHECK (damage_level IN ('Low','Medium','High')),

    status VARCHAR(20) NOT NULL
        CHECK (status IN ('Pending','Approved','Inactive','Rejected'))
        DEFAULT 'Pending',

    FOREIGN KEY (person_id) REFERENCES person(id) ON DELETE CASCADE,
    FOREIGN KEY (registered_by) REFERENCES person(id) ON DELETE SET NULL
);

-- 6. AID
CREATE TABLE aid (
    id SERIAL PRIMARY KEY,

    name VARCHAR(50) NOT NULL UNIQUE,
    unit VARCHAR(20) NOT NULL,
    description VARCHAR(250) NULL
);

-- 7. AIDSTOCK
CREATE TABLE aidstock (
    id SERIAL PRIMARY KEY,

    provider_id INTEGER NOT NULL,
    stock_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (provider_id) REFERENCES provider(id) ON DELETE CASCADE
);

-- 8. AIDDETAIL
CREATE TABLE aiddetail (
    id SERIAL PRIMARY KEY,

    stock_id INTEGER NOT NULL,
    aid_id INTEGER NOT NULL,

    quantity INTEGER NOT NULL
        CHECK (quantity > 0),

    FOREIGN KEY (stock_id) REFERENCES aidstock(id) ON DELETE CASCADE,
    FOREIGN KEY (aid_id) REFERENCES aid(id) ON DELETE RESTRICT,

    CONSTRAINT uq_aiddetail UNIQUE (stock_id, aid_id)
);

-- 9. INVENTORY
CREATE TABLE inventory (
    id SERIAL PRIMARY KEY,

    provider_id INTEGER NOT NULL,
    aid_id INTEGER NOT NULL,

    available_quantity INTEGER NOT NULL
        CHECK (available_quantity >= 0),

    last_updated TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (provider_id) REFERENCES provider(id) ON DELETE CASCADE,
    FOREIGN KEY (aid_id) REFERENCES aid(id) ON DELETE RESTRICT,

    CONSTRAINT uq_inventory UNIQUE (provider_id, aid_id)
);

-- 10. VICTIMNEED
CREATE TABLE victimneed (
    id SERIAL PRIMARY KEY,

    victim_id INTEGER NOT NULL,
    request_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    urgency_level VARCHAR(10) NOT NULL
        CHECK (urgency_level IN ('Low','Medium','High')),

    status VARCHAR(20) NOT NULL
        CHECK (status IN ('Pending','Assigned','Delivered','Cancelled'))
        DEFAULT 'Pending',

    FOREIGN KEY (victim_id) REFERENCES victim(id) ON DELETE CASCADE
);

-- 11. NEEDDETAIL
CREATE TABLE needdetail (
    id SERIAL PRIMARY KEY,

    victim_need_id INTEGER NOT NULL,
    aid_id INTEGER NOT NULL,

    quantity INTEGER NOT NULL
        CHECK (quantity > 0),

    FOREIGN KEY (victim_need_id) REFERENCES victimneed(id) ON DELETE CASCADE,
    FOREIGN KEY (aid_id) REFERENCES aid(id) ON DELETE RESTRICT,

    CONSTRAINT uq_needdetail UNIQUE (victim_need_id, aid_id)
);

-- 12. AIDASSIGNMENT
CREATE TABLE aidassignment (
    id SERIAL PRIMARY KEY,

    victim_need_id INTEGER NOT NULL,
    provider_id INTEGER NOT NULL,
    staff_id INTEGER NOT NULL,

    assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    delivered_at TIMESTAMP NULL,

    status VARCHAR(20) NOT NULL
        CHECK (status IN ('Assigned', 'PendingConfirmation', 'Delivered','Cancelled'))
        DEFAULT 'Assigned',

    FOREIGN KEY (victim_need_id) REFERENCES victimneed(id) ON DELETE CASCADE,
    FOREIGN KEY (provider_id) REFERENCES provider(id) ON DELETE RESTRICT,
    FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE RESTRICT
);




INSERT INTO aid (name, unit, description) VALUES
('Food', 'Packet', 'Ready-to-eat or dry food for flood victims'),
('Water', 'Bottle', 'Safe drinking water'),
('Medicine', 'Kit', 'Essential medicines and first-aid supplies'),
('Tent', 'Piece', 'Temporary shelter for displaced families');


INSERT INTO Person (fName, lName, CNIC, Gender, Phone, Email, Address, Street, City, Role, Username, Password) VALUES

('Meer', 'Hamza', '33100-0000000-1', 'Male', '03456789123', 'admin@fdtms.org', 'Somewhere', 'Nowhere', 'Earth', 'Admin', 'meerhamza', 'adminpass'),

-- Staff
('Usman', 'Malik', '42101-9998887-6', 'Male', '0301-2345678', 'usmanmalik@gmail.com', 'House #12, Sector G-9', NULL, 'Islamabad', 'Staff', 'usmanmalik', 'usmanmalik01'),
('Fatima', 'Zahra', '42201-1112223-3', 'Female', '0345-6789012', 'fatimazahra@gmail.com', 'Office #5, NGO Building', 'Clifton', 'Karachi', 'Staff', 'fatimazahra', 'fatimazahra01'),
('Aamir', 'Siddiqui', '42101-2223334-5', 'Male', '0305-1112233', 'aamirsiddiqui@gmail.com', 'Relief Office', 'Gulberg', 'Lahore', 'Staff', 'aamirsiddiqui', 'aamirsiddiqui01'),
('Nida', 'Farooq', '35201-3334445-6', 'Female', '0322-4445566', 'nidafarooq@gmail.com', 'District Office', 'Civil Lines', 'Faisalabad', 'Staff', 'nidafarooq', 'nidafarooq01'),
('Sadia', 'Noor', '61101-1119998-2', 'Female', '0310-9998877', 'sadianoor@gmail.com', 'Relief Center', 'Hayatabad', 'Peshawar', 'Staff', 'sadianoor', 'sadianoor01'),

-- Victim 
('Ali', 'Hassan', '42201-1231231-2', 'Male', '0334-5678901', 'alihassan@gmail.com', 'House #29, Block 2', 'F-7 Markaz', 'Islamabad', 'Victim', 'alihassan', 'alihassan01'),
('Ahmed', 'Khan', '42101-1234567-8', 'Male', '0300-1234567', 'ahmedkhan@gmail.com', 'House #45, Block 3', 'Gulshan-e-Iqbal', 'Karachi', 'Victim', 'ahmedkhan', 'ahmedkhan01'),
('Sana', 'Ahmed', '42201-9876543-2', 'Female', '0312-3456789', 'sanaahmed@gmail.com', 'Flat 302, Al-Habib Apartments', 'F-11', 'Islamabad', 'Victim', 'sanaahmed', 'sanaahmed01'),
('Muhammad', 'Ali', '35201-4567890-1', 'Male', NULL, NULL,  'Street 12, Near Jamia Masjid', 'Samanabad', 'Lahore', 'Victim', 'muhammadali', 'muhammadali01'),
('Ayesha', 'Raza', '33100-5678901-3', 'Female', '0333-4567890', 'ayesharaza@gmail.com', NULL, NULL, 'Multan', 'Victim', 'ayesharaza', 'ayesharaza01'),
('Bilal', 'Akram', '37405-2345678-1', 'Male', '0302-9876543', 'bilalakram@gmail.com', 'House #18', 'Satellite Town', 'Rawalpindi', 'Victim', 'bilalakram', 'bilalakram01'),
('Zainab', 'Saeed', '61101-3456789-5', 'Female', '0315-8765432', 'zainabsaeed@gmail.com', 'Street 7', 'University Town', 'Peshawar', 'Victim', 'zainabsaeed', 'zainabsaeed01'),
('Imran', 'Shah', '17301-4567890-2', 'Male', '0331-2233445', 'imranshah@gmail.com', 'Village Bandi', 'Abbottabad Road', 'Mansehra', 'Victim', 'imranshah', 'imranshah01'),
('Maryam', 'Nawaz', '54400-1239876-4', 'Female', NULL, 'maryamnawaz@gmail.com', 'House #10', NULL, 'Sargodha', 'Victim', 'maryamnawaz', 'maryamnawaz01'),
('Kashif', 'Mehmood', '36302-9876543-7', 'Male', '0346-1122334', NULL, 'House #56', 'People Colony', 'Faisalabad', 'Victim', 'kashifmehmood', 'kashifmehmood01'),

-- Providers
('Hina', 'Iqbal', '35202-6543210-9', 'Female', '0300-5556666', 'hinaiqbal@gmail.com', 'Safe Haven Shelter', 'Model Town', 'Lahore', 'Provider', 'hinaiqbal', 'hinaiqbal01'),
('Dr. Sara', 'Khan', '42101-7778889-4', 'Female', '0321-9876543', 'drsara@gmail.com', 'Room 204, City Hospital', 'DHA Phase 5', 'Karachi', 'Provider', 'drsara', 'drsara01'),
('Abdul', 'Rehman', '33100-4561237-1', 'Male', '0336-7788990', 'abdulrehman@gmail.com', 'Medical Camp', 'Cantt', 'Multan', 'Provider', 'abdulrehman', 'abdulrehman01'),
('Ayesha', 'Malik', '37405-1112223-8', 'Female', '0307-1239876', 'ayeshamalik@gmail.com', 'Shelter Home', 'Saddar', 'Rawalpindi', 'Provider', 'ayeshamalik', 'ayeshamalik01'),
('Naveed', 'Aslam', '36302-6549873-5', 'Male', '0320-4567891', 'naveedaslam@gmail.com', 'Relief Warehouse', 'Jinnah Colony', 'Faisalabad', 'Provider', 'naveedaslam', 'naveedaslam01'),
('Farah', 'Yousaf', '61101-6541238-0', 'Female', '0314-5678901', 'farahyousaf@gmail.com', 'Community Health Center', 'University Road', 'Peshawar', 'Provider', 'farahyousaf', 'farahyousaf01');

INSERT INTO Provider (person_id, org_name, org_type, phone, email, address, status) VALUES
(Hina, 'Safe Haven Shelter', 'Non-Govt', '0300-5556666', 'contact@safehaven.pk', 'Model Town Extension, Lahore', 'Approved');
(Dr, 'City General Hospital', 'Govt', '0321-9876543', 'info@cityhospital.pk', 'Room 204, DHA Phase 5, Karachi', 'Approved'),
(Abdul, 'Multan Medical Relief Center', 'Non-Govt', '061-4512345', 'info@mmrc.pk', 'Medical Camp, Cantt, Multan', 'Approved'),
(Ayesha, 'Hope Shelter Home', 'Non-Govt', '051-4578901', 'contact@hopeshelter.pk', 'Shelter Home, Saddar, Rawalpindi', 'Approved'),
(Naveed, 'Faisalabad Relief Warehouse', 'Govt', '041-8765432', 'warehouse@frw.gov.pk', 'Relief Warehouse, Jinnah Colony, Faisalabad', 'Approved'),
(Farah, 'Community Health Center Peshawar', 'Non-Govt', '091-5678901', 'support@chcp.pk', 'Community Health Center, University Road, Peshawar', 'Pending');

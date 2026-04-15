// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract MedicalRecord {
    
    // Bemorning tibbiy varaqasi (Elektron Tibbiy Karta)
    struct Record {
        string diagnosis;
        string treatmentORdrugs;
        uint256 timestamp;
        address doctor;
    }

    // Har bir bemor uchun kasalliklar tarixi ro'yxati
    mapping(address => Record[]) private patientRecords;
    
    // Bemor qaysi shifokorga ruxsat ekanligini belgilaydigan struktura
    // BemorAdresi => (ShifokorAdresi => RuxsatBormi)
    mapping(address => mapping(address => bool)) public authorizedDoctors;

    // ----- AUDIT EVENTS (Kuzatuv Tarixi) -----
    event RecordAdded(address indexed patient, address indexed doctor, string diagnosis);
    event AccessGranted(address indexed patient, address indexed doctor);
    event AccessRevoked(address indexed patient, address indexed doctor);
    event RecordAccessed(address indexed patient, address indexed viewer, uint256 timestamp);
    event MedicineVerified(address indexed verifier, string serialNumber, bool isAuthentic);

    // 1. Shifokor yoki Foydalanuvchiga tibbiy xaritaga kirish uchun RUXSAT berish
    function grantAccess(address _doctor) public {
        authorizedDoctors[msg.sender][_doctor] = true;
        emit AccessGranted(msg.sender, _doctor);
    }

    // 2. Ruxsatni qaytarib olish
    function revokeAccess(address _doctor) public {
        authorizedDoctors[msg.sender][_doctor] = false;
        emit AccessRevoked(msg.sender, _doctor);
    }

    // 3. Shifokor tomonidan bemorga yangi tashxis kiritish
    function addRecord(address _patient, string memory _diagnosis, string memory _treatment) public {
        // Kontraktga kiritayotgan shaxs shifokorb bo'lishi va aynan u bemordan RUXSAT olgan bo'lishi shart!
        require(authorizedDoctors[_patient][msg.sender], "Siz ushbu bemor xaritasiga ruxsatga ega emassiz!");

        Record memory newRecord = Record({
            diagnosis: _diagnosis,
            treatmentORdrugs: _treatment,
            timestamp: block.timestamp,
            doctor: msg.sender
        });

        patientRecords[_patient].push(newRecord);

        // Audit Trail (Tarix yozilishi)
        emit RecordAdded(_patient, msg.sender, _diagnosis);
    }

    // 4. Bemor ma'lumotlarini o'qish (Faqatgina ruxsat etilgan shifokor yoki bemor o'zi o'qiydi)
    function getRecords(address _patient) public returns (Record[] memory) {
        require(
            msg.sender == _patient || authorizedDoctors[_patient][msg.sender], 
            "O'qish uchun huquqingiz yo'q!"
        );

        // Kim o'qiganini monitoring qilish uchun audit yozish
        emit RecordAccessed(_patient, msg.sender, block.timestamp);

        return patientRecords[_patient];
    }

    // 5. Haqiqiy Dorilarni Tekshirish (Misol uchun seriya raqamini xesh orqali tekshirish)
    mapping(string => bool) public validMedicines; // Tizimdagi ro'yxatdan o'tgan dorilar

    // Faqat admin dori ro'yxatga ololadi deb faraz qilsak bo'ladi, biz ixtiyoriy ro'yxat qo'shamiz
    constructor() {
        validMedicines["MED-001-XYZ"] = true; // Paratsetamol rasmiy
        validMedicines["MED-999-ABC"] = true; // Antibiotik rasmiy
    }

    function verifyMedicine(string memory _serialNumber) public returns (bool) {
        bool isValid = validMedicines[_serialNumber];
        
        emit MedicineVerified(msg.sender, _serialNumber, isValid);
        return isValid;
    }
}

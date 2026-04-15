# Web3 Medical Record System - 6-Topshiriq

Ushbu loyiha blokcheyn texnologiyasi asosida tibbiy ma'lumotlarni xavfsiz saqlash va boshqarish platformasi hisoblanadi.

## Asosiy Funksiyalar
- **Patient Privacy:** Bemor o'z ma'lumotlarini qaysi shifokorga ko'rsatishni o'zi hal qiladi (`grantAccess`/`revokeAccess`).
- **Doctor Records:** Ruxsat olgan shifokorlargina bemor uchun yangi tashxis va muolajalarni blokcheynga kirita oladi.
- **Audit Trail:** Har bir ma'lumot kiritilishi va o'qilishi blokcheyn tarixida (`events`) muhrlanib qoladi.
- **Medicine Verification:** Dorilarning haqiqiyligini seriya raqamlari orqali tekshirish tizimi integratsiya qilingan.

## Texnologik stek
- **Backend:** Solidity (Smart Contract)
- **Frontend:** React.js, Vite
- **Web3:** Ethers.js, Web3Modal
- **Tarmoq:** Ethereum Sepolia Testnet

## Qanday ishga tushiriladi?
1. Remix orqali `contracts/MedicalRecord.sol` ni deploy qiling.
2. Kontrakt manzilini `src/abi.js` dagi `contractAddress` ga qo'ying.
3. `npm install` va `npm run dev` buyruqlarini bering.

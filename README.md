# English Quiz App — 3 Seviyeli İngilizce Quiz

.NET 8 Web API + SQL Server LocalDB (EF Core) backend ve React Native (Expo + TypeScript) mobil uygulama.

```
EnglishQuizApp/
├── backend/
│   ├── EnglishQuizApp.sln
│   ├── QuizApp.API/             # Controllers, SessionAuthenticationHandler, GlobalExceptionMiddleware, Program.cs
│   ├── QuizApp.Core/            # Entities, DTOs, Interfaces, DifficultyLevel enum, ApiResponse<T>
│   ├── QuizApp.Infrastructure/  # QuizDbContext, DatabaseInitializer, DataSeeder (40 soru)
│   └── QuizApp.Services/        # AuthService, SessionService, QuizEngine, LevelService, StatsService, PasswordHasher
└── mobile/
    ├── App.tsx, app.json, eas.json, .env
    └── src/
        ├── api/          # Axios istemcisi (Bearer interceptor, 401 → çıkış), servisler, tipler
        ├── components/   # QuizOptionCard, LevelCard, ProgressBar, Header, AnswerReviewItem ...
        ├── context/      # AuthContext (expo-secure-store)
        ├── navigation/   # AuthStack, MainAppStack (Bottom Tabs + Stack), RootNavigator
        └── screens/      # Login, Register, Home, Level, Quiz, Result, Mistakes, Stats
```

## Gereksinimler

| Araç | Not |
|---|---|
| .NET 8 SDK | `winget install Microsoft.DotNet.SDK.8` |
| SQL Server Express LocalDB | Visual Studio Installer → "Data storage and processing" veya `winget install Microsoft.SQLServer.2022.Express` (LocalDB bileşeni) |
| Node.js 20 LTS+ | `winget install OpenJS.NodeJS.LTS` |
| Android Studio (Emulator) / Expo Go | iOS Simulator yalnızca macOS'ta çalışır |

## 1. Backend

```powershell
cd backend
dotnet restore
dotnet tool install --global dotnet-ef --version 8.*      # bir kez
dotnet ef migrations add InitialCreate -p QuizApp.Infrastructure -s QuizApp.API
dotnet run --project QuizApp.API
```

- API `http://0.0.0.0:5000` üzerinde dinler (`Properties/launchSettings.json`). Swagger: http://localhost:5000/swagger
- Açılışta `DatabaseInitializer` migration'ları uygular (`EnglishQuizDb`, `(localdb)\MSSQLLocalDB`) ve `Questions` tablosu boşsa 40 soruyu (15 / 15 / 10) yükler.
- Migration oluşturmadan çalıştırırsanız şema `EnsureCreated` ile kurulur. Sonradan migration eklerseniz önce `dotnet ef database drop -p QuizApp.Infrastructure -s QuizApp.API` çalıştırın.
- Fiziksel cihazdan bağlanacaksanız Windows Güvenlik Duvarı'nda 5000 numaralı TCP portuna izin verin.

## 2. Mobil

```powershell
cd mobile
npm install
npx expo install --fix      # Expo SDK ile uyumlu paket sürümlerini hizalar
npx expo start              # a = Android Emulator, i = iOS Simulator, QR = Expo Go
```

`.env` dosyası API adresini belirler:

| Ortam | Değişken | Varsayılan |
|---|---|---|
| Android Emulator | `EXPO_PUBLIC_API_URL_ANDROID` | `http://10.15.167.60:5000` |
| iOS Simulator | `EXPO_PUBLIC_API_URL_IOS` | `http://localhost:5000` |
| Fiziksel cihaz (Expo Go) | `EXPO_PUBLIC_API_URL` | ör. `http://192.168.1.20:5000` (tanımlıysa diğerlerini ezer) |

> `package.json` Expo SDK 52 ile sabitlenmiştir. Telefonunuzdaki Expo Go daha yeni bir SDK istiyorsa:
> `npx expo install expo@latest` ardından `npx expo install --fix`.

### Build (4. hafta)

```powershell
npm install -g eas-cli
eas login
eas build -p android --profile preview      # test APK
eas build -p android --profile production   # AAB (Play Store)
eas build -p ios --profile production       # IPA (Apple Developer hesabı gerekir)
```

Store build'leri LocalDB'ye erişemez; yayın öncesinde API'nin erişilebilir bir sunucuda (HTTPS) çalışması ve `EXPO_PUBLIC_API_URL` değerinin ona ayarlanması gerekir. `app.json` içindeki cleartext HTTP / `NSAllowsArbitraryLoads` ayarları yalnızca yerel geliştirme içindir.

## API

Tüm yanıtlar `{ "success": true, "data": { ... }, "message": null }` zarfıyla döner. Hatalarda 400 / 401 / 404 ile `success: false` ve açıklayıcı `message` gelir.

| Metot | Yol | Açıklama |
|---|---|---|
| POST | `/api/auth/register` | Kayıt + oturum açar, `sessionToken` döner |
| POST | `/api/auth/login` | `emailOrUsername` + `password` ile giriş |
| POST | `/api/auth/logout` | Aktif oturumu `IsRevoked = true` yapar |
| GET | `/api/auth/me` | Profil ve toplam puan |
| GET | `/api/levels/{level}/topics` | Seviyenin konuları ve soru sayıları |
| POST | `/api/quiz/start` | `{ level, topicId?, questionCount: 5\|10, mistakesOnly? }` |
| POST | `/api/quiz/{attemptId}/submit-answer` | `{ questionId, selectedOption }` → doğru/yanlış + Türkçe açıklama |
| POST | `/api/quiz/{attemptId}/finish` | Puanı hesaplar, `TotalScore` günceller, seviye önerisi + cevap incelemesi döner |
| GET | `/api/quiz/mistakes?level=` | Son cevabı yanlış olan sorular |
| GET | `/api/user/stats` | Toplam puan, test sayısı, seviye bazlı başarı, son testler |
| PUT | `/api/user/preferred-level` | `{ level }` — seviye geçiş önerisini kabul etme |

## İş kuralları

- **Soru seçimi:** Seçilen seviye/konu havuzundan rastgele 5 veya 10 soru. Kullanıcının daha önce doğru bildiği sorular en sona bırakılır; soru sırası ve şık sırası her testte karıştırılır (şıklar orijinal A–D anahtarlarını korur).
- **Puan:** Seviye 1 = 10, Seviye 2 = 15, Seviye 3 = 20 puan / doğru. Yanlış veya boş cevap puan düşürmez.
- **Seviye önerisi:** Aynı seviyede (tekrar modu hariç) arka arkaya son 2 testte %80 ve üzeri → test sonu ekranında üst seviyeye geçiş önerisi.
- **Oturum:** 256-bit rastgele token, veritabanında SHA-256 özeti saklanır, 7 gün geçerli. Süresi dolmuş/iptal edilmiş token → 401; mobil uygulama SecureStore kaydını silip Login ekranına döner.
- **Yanlışlarım (Review Mode):** Son cevabı yanlış olan sorular listelenir; "Tekrar çöz" yalnızca bu sorulardan test başlatır. Doğru cevaplanan soru listeden çıkar.

## Spesifikasyona eklenenler

- `QuizAttempts`: `IsReviewMode`, `TotalQuestions`, `CorrectCount`
- `QuizAttemptAnswers`: `OrderIndex`, `AnsweredAt` (`SelectedOption` boş olabilir = boş bırakıldı)
- `PUT /api/user/preferred-level` uç noktası

---
name: google-meet-timer
description: Google Meet otaq linki yaradır, Google Calendar-da Meet linkli toplantı planlaşdırır və aktiv görüşün keçən/qalan vaxtını (gündəm bütçəsi ilə) izləyir.
---

# google-meet-timer

Google Meet üçün üç funksiyalı bacarıq (skill). Orijinal mühit Kimi browser agent-dir, lakin `google-meet-timer.js` faylındakı `googleMeetTimer` funksiyası hər hansı brauzer tabında (`evaluate` və ya DevTools Console) icra oluna bilər.

## Funksiyalar

### 1. Dərhal toplantı linki (`action: 'create'`)
- Təsadüfi, Google Meet formatında otaq linki (`https://meet.google.com/xxx-xxxx-xxx`) yaradır.
- Link ilk nəfər qoşulanda otağı aktivləşdirir.
- Səni avtomatik zəngə qoşmur və kameranı açmır: linki açıb **Join now** düyməsinə özün basırsan.

### 2. Google Calendar-da planlaşdırma (`action: 'schedule'`)
- Görüşün adı, başlanğıc tarixi-saatı (`dateTime`), müddəti (`durationMin`) və dəvətlilər (`guests`) ilə **Google Calendar template** linki yaradır.
- Hadisənin `details` hissəsində Meet otaq linki olur, dəvətlilər `add` parametrinə yazılır.
- Linki açanda hadisə təqvimdə artıq dolmuş görünür; **Save (Saxla)** düyməsini istifadəçi özü basır (bu, dəvətlərin avtomatik və ya səhvən göndərilməsinin qarşısını alır).

### 3. Aktiv toplantı vaxtı izləyicisi (`action: 'status' | 'start' | 'stop'`)
- Yalnız `meet.google.com` səhifəsində işləyir.
- Sağ alt küncdə **yalnız sənə görünən** lokal canlı saat paneli qoyur (keçən vaxt, qalan vaxt və dolulıq faizi).
- Son 5 dəqiqədə rəngi sarıya, vaxt bitəndə qırmızıya döndərir.
- Başlanğıcı `localStorage`-də həmin otaq üçün yadda saxlayır (yenidən çağırışda saat sıfırlanmır).
- Gündəm büdçəsi: `agenda: "Açılış:5,Hesabat:15,Müzakirə:10"` və ya hər dəfəsində avtomatik `myAdvice` tövsiyələri verir.
- Google Meet-in **Trusted Types** siyasəti ilə uyğundur (`innerHTML` əvəzinə `createElement`/`textContent`).

## İstifadə nümunələri (JavaScript)

```js
// Yeni Meet linki yarat
await googleMeetTimer({ action: 'create', title: 'Layihə iclası' });

// Calendar-da planlaşdır (40 dəqiqəlik, 2 dəvətli)
await googleMeetTimer({
  action: 'schedule',
  title: 'Həftəlik iclas',
  dateTime: '2026-06-15 15:30',
  durationMin: 45,
  guests: 'colleague1@example.com,colleague2@example.com'
});

// Aktiv Meet tabında timer-i 30 dəqiqəyə başlat və gündəm yaz
await googleMeetTimer({
  action: 'start',
  durationMin: 30,
  agenda: 'Açılış:5,Hesabat:15,Müzakirə:10'
});

// Timer-i dayandır və paneli sil
await googleMeetTimer({ action: 'stop' });
```

## Parametrlər cədvəli

| Parametr | Təyinat |
|---|---|
| `action` | `create`, `schedule`, `status` (varsayılan), `start`, `stop` |
| `title` | Görüşün adı (create/schedule) |
| `dateTime` | `YYYY-MM-DD HH:mm` və ya ISO formatında (schedule) |
| `durationMin` | Müddət dəqiqə ilə (varsayılan 30) |
| `guests` | Vergüllə ayrılmış e-poçt ünvanları (schedule) |
| `autoOpen` | `true` verilərsə yaratılan linki yeni tabda açmağa çalışır (varsayılan: false) |
| `agenda` | `Başlıq:dəq` cütləri, vergüllə ayrılmış (timer) |
| `overlay` | `'false'` verilərsə ekrandakı saat paneli çıxarılmır (timer) |

## Qeydlər və məhdudiyyətlər
- Timer paneli yalnız brauzerində lokal görünür; digər iştirakçılar onu görmür.
- Generasiya olunan otaq kodu Google-un serverlərində əvvəlcədən qeydiyyata alınmır — otaq ilk iştirakçı daxil olduqda yaranır.

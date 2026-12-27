# google-meet-timer

Google Meet üçün toplantı yaratma, təqvimdə planlaşdırma və aktiv görüşün vaxtını izləmə bacarığı (`SKILL.md` + `google-meet-timer.js`).

## Nə edə bilir?

1. **Dərhal Meet linki yaratma (`action: 'create'`):** `https://meet.google.com/xxx-xxxx-xxx` formatında otaq linki verir. Otaq ilk nəfər qoşulanda aktivləşir. Avtomatik kamera/mikrofonu açmır.
2. **Google Calendar-da planlaşdırma (`action: 'schedule'`):** Verilən başlıq, tarix-saat, müddət və dəvətli e-poçtları ilə öncədən doldurulmuş Google Təqvim hadisəsi linki yaradır; hadisənin daxilində Meet linki də olur. Yadda saxlamaq (`Save`) və dəvətləri göndərmək üçün istifadəçi özü təsdiqləyir.
3. **Toplantı vaxtı izləyicisi (`action: 'status' | 'start' | 'stop'`):** Yalnız `meet.google.com` səhifəsində işləyir və sağ alt küncə yalnız istifadəçiyə görünən lokal taymer paneli qoyur. Son 5 dəqiqədə rəngi sarı, vaxt bitəndə qırmızı olur.

## Özəl xüsusiyyətlər
- **Gündəm büdçəsi (time-boxing):** `agenda: 'Açılış:5,Hesabat:15,Müzakirə:10'` parametri ilə hansı mərhələdə olmaq lazım olduğunu hesablayır.
- **Ağıllı tövsiyələr (`myAdvice`):** Vaxtın 60%-i keçəndə prioritetləşdirmə, son 5 dəqiqədə qərar və vəzifələri yazdırma, müddət bitəndə isə “parking lot” (sonraya qalan mövzular) tövsiyələri verir.
- **Yaddaşda qalan başlanğıc:** Saatı `localStorage`-də həmin otaq üçün saxlayır, səhifə yenilənsə belə sıfırlanmır.
- **Trusted Types uyğunluğu:** Google Meet-in təhlükəsizlik siyasətini pozmamaq üçün bütün panel elementləri `createElement` / `textContent` ilə qurulur.

## Necə istifadə olunur?

1. `google-meet-timer.js` faylının məzmununu brauzerin DevTools Console-una yapışdır (və ya brauzer agentində `evaluate` ilə işlət).
2. Funksiyanı çağır:

```js
// Yeni Meet linki
await googleMeetTimer({ action: 'create' });

// Planlaşdırılmış görüş (Google Calendar linki qaytarır)
await googleMeetTimer({
  action: 'schedule',
  title: 'Layihə iclası',
  dateTime: '2026-06-15 15:30',
  durationMin: 45,
  guests: 'test1@example.com,test2@example.com'
});

// Aktiv Meet səhifəsində timer başlat
await googleMeetTimer({
  action: 'start',
  durationMin: 30,
  agenda: 'Açılış:5,Hesabat:15,Müzakirə:10'
});

// Timer-i dayandır və sil
await googleMeetTimer({ action: 'stop' });
```

Daha ətraflı təlimat və parametrlər üçün: [SKILL.md](./SKILL.md).

## Lisenziya
MIT

window.PLAYLISTY_CONFIG = {
  // 1. Link do opublikowanego Arkusza Google w formacie CSV
  // (Plik -> Udostępnij -> Opublikuj w internecie -> wybierz arkusz i "Wartości rozdzielone przecinkami (.csv)")
  // Zostaw puste '', jeśli chcesz na razie korzystać tylko z poniższej listy głównej.
  googleSheetCsvUrl: '',

  // 2. Link do Formularza Google: "Zaproponuj playlistę"
  // (Możesz wkleić zwykły link do formularza — skrypt sam dopasuje go do okienka na stronie)
  formPlaylistUrl: '',

  // 3. Link do Formularza Google: "Zaproponuj utwór do istniejącej playlisty"
  formTrackUrl: '',

  // 4. Twoje główne playlisty (zawsze widoczne na górze — podmień linki na swoje!)
  // Obsługiwane linki: Spotify (playlist / album / track) oraz YouTube / YouTube Music (playlist)
  glownePlaylisty: [
    {
      nazwa: 'Główna Impreza — Mecepy',
      klimat: 'Impreza',
      autor: 'Mecepy',
      opis: 'Podstawowa składanka startowa na domówki. Podmień link w pliku playlisty-config.js na własną playlistę Spotify.',
      link: 'https://open.spotify.com/playlist/37i9dQZF1DX0XUsuxWHRQd'
    },
    {
      nazwa: 'Rock / Metal — Wieczór',
      klimat: 'Rock / Metal',
      autor: 'Mecepy',
      opis: 'Mocniejsze brzmienia na wieczór i granie. Możesz podmienić link na swój w playlisty-config.js.',
      link: 'https://open.spotify.com/playlist/37i9dQZF1DWWOaP4H0w5b0'
    }
  ]
};

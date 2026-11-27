(function () {
  const langBtn = document.getElementById('langSwitch');
  let isAr = true;

  function applyLang() {
    document.documentElement.lang = isAr ? 'ar' : 'en';
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    langBtn.textContent = isAr ? 'English' : 'العربية';
    document.querySelectorAll('[data-ar][data-en]').forEach((el) => {
      el.textContent = isAr ? el.getAttribute('data-ar') : el.getAttribute('data-en');
    });
  }

  if (langBtn) {
    langBtn.addEventListener('click', () => {
      isAr = !isAr;
      applyLang();
    });
  }
})();

/**
 * Настройки приёма заявок.
 *
 * leadEndpoint — URL веб-приложения Google Apps Script.
 * Он выглядит так: https://script.google.com/macros/s/XXXXXXXX/exec
 *
 * Пока строка пустая, форма работает в резервном режиме:
 * открывает WhatsApp с готовым сообщением.
 */
window.SITE_CONFIG = {
  leadEndpoint: "https://script.google.com/macros/s/AKfycbzJX_37THErt6tyh3_AprBBAT2DZkS-IamMc3O2NVlH9fvNGJrinw3XIePVec4Btbh5Rg/exec",
  whatsappNumber: "79097588834"
};

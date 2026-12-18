const contactDialog = document.querySelector('#contact-dialog');
const contactTitle = document.querySelector('#contact-title');
const contactDescription = document.querySelector('#contact-description');
const contactEmail = document.querySelector('#contact-email');
document.querySelectorAll('[data-contact]').forEach(button => {
  button.addEventListener('click', event => {
    event.preventDefault();

    const tours = button.dataset.contact === 'tours';
    contactTitle.textContent = tours ? 'Спросить о турах' : 'Связаться с нами';
    contactDescription.textContent = tours
      ? 'Расскажите, когда хотите приехать и на сколько дней. Обсудим маршрут вместе.'
      : 'Поможем выбрать экскурсию и уточнить даты поездки.';
    contactEmail.href = tours
      ? 'mailto:booking@baikalvisa.ru?subject=' + encodeURIComponent('Вопрос о многодневных турах')
      : 'mailto:booking@baikalvisa.ru';
    const subject = button.dataset.contact === 'route'
      ? document.querySelector('.media-heading h1').textContent.trim()
      : button.dataset.subject;
    if (subject) {
      contactTitle.textContent = button.textContent.trim().replace(' →', '');
      contactDescription.textContent = subject + '. Свяжитесь с нами, чтобы обсудить даты и условия поездки.';
      contactEmail.href = 'mailto:booking@baikalvisa.ru?subject=' + encodeURIComponent(subject);
    }
    contactDialog.showModal();
  });
});
contactDialog.addEventListener('click', event => {
  if (event.target !== contactDialog) return;
  const box = contactDialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) contactDialog.close();
});

const partnerTrack = document.querySelector('#partner-track');
if (partnerTrack) {
  const copy = partnerTrack.firstElementChild.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  partnerTrack.append(copy);
}

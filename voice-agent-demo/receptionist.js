(() => {
  'use strict';
  const actions = [...document.querySelectorAll('[data-action]')];
  const caller = document.getElementById('caller');
  const reply = document.getElementById('response');
  const status = document.getElementById('booking-status');
  const availability = document.getElementById('availability');
  const audioStatus = document.getElementById('audio-status');
  const synth = typeof speechSynthesis === 'undefined' ? null : speechSynthesis;
  let selected = null, booked = false;
  const slots = {'day-a':'Day A at 10 am','day-b':'Day B at 2 pm'};
  const voice = () => {
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return null;
    try {
      return synth.getVoices().filter(v => v.localService === true && /^en(?:[-_]|$)/i.test(v.lang))
        .sort((a,b)=>Number(/^en[-_]GB$/i.test(b.lang))-Number(/^en[-_]GB$/i.test(a.lang)))[0] || null;
    } catch { return null; }
  };
  function refreshAudio() {
    audioStatus.textContent = voice() ? 'Local English voice available. Select Listen to hear the reply.' : 'Text mode · no verified on-device English voice available.';
  }
  function stopAudio() { if (synth) synth.cancel(); }
  function say(question, message) {
    stopAudio();
    caller.textContent = question;
    reply.textContent = message;
  }
  function update() {
    status.textContent = booked ? 'Confirmed (simulated) · ' + selected : selected ? 'Selected · ' + selected + ' · awaiting confirmation' : 'No simulated booking';
    for (const button of actions) {
      const key = button.dataset.action;
      if (key === 'confirm') button.disabled = !selected || booked;
      if (key in slots) button.disabled = availability.hidden || booked;
    }
  }
  function run(key) {
    switch (key) {
      case 'hours':
        say('What are your opening hours?', 'Our fictional workshop is open Monday to Friday, 8 am to 5 pm. We are closed at weekends.'); break;
      case 'services':
        say('What services do you offer?', 'The demo workshop offers routine servicing, brake checks and vehicle diagnostics. A real garage would confirm the exact scope and quote.'); break;
      case 'book':
        if (booked) {
          say('Can I book a service?', 'A simulated service is already reserved. Cancel or reset it to try another.'); break;
        }
        selected = null; availability.hidden = false;
        say('Can I book a routine service?', 'For this simulated routine service, there are two imaginary diary slots: Day A at 10 am or Day B at 2 pm. Please choose one.'); break;
      case 'day-a': case 'day-b':
        if (availability.hidden || booked) return;
        selected = slots[key];
        say('I would like ' + selected + '.', 'You selected ' + selected + '. Please confirm the simulated appointment, or cancel.'); break;
      case 'confirm':
        if (!selected || booked) return;
        booked = true;
        say('Yes, please confirm.', 'Your simulated service on ' + selected + ' is confirmed for the fictional workshop. No real appointment has been made.'); break;
      case 'cancel':
        selected = null; booked = false; availability.hidden = true;
        say('Cancel the example appointment.', 'The simulated diary reservation has been cleared.'); break;
      case 'other':
        say('Can you provide a specialist quote?', 'That needs a human member of the garage team. This simulation only demonstrates a handoff; no real message or call has been made.'); break;
      case 'emergency':
        say('There is an urgent safety issue.', 'If you are in immediate danger, contact local emergency services. This demonstration cannot assess a vehicle or arrange emergency assistance.'); break;
      case 'reset':
        selected = null; booked = false; availability.hidden = true;
        say('New simulated call', 'Hello, this is Alex, the virtual receptionist at our fictional Example Auto Workshop. How can I help?'); break;
      case 'listen': {
        const local = voice();
        if (!local) { refreshAudio(); return; }
        stopAudio();
        const utterance = new SpeechSynthesisUtterance(reply.textContent);
        utterance.voice = local;
        utterance.lang = local.lang;
        utterance.rate = 0.95;
        utterance.onerror = () => {audioStatus.textContent = 'Text mode · audio playback is unavailable on this device.';};
        synth.speak(utterance);
        break;
      }
    }
    update();
  }
  for (const button of actions) button.addEventListener('click',()=>run(button.dataset.action));
  if (synth) synth.addEventListener('voiceschanged',refreshAudio);
  refreshAudio();
  run('reset');
})();

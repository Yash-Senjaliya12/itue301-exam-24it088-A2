const events = require('../events/appointmentEvents');
events.on('appointment-booked', async payload => {
  const stamp = () => new Date().toISOString();
  console.log(`[REMINDER] start ${stamp()} appointment=${payload.appointmentNo}`);
  try {
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log(`[REMINDER] done ${stamp()} appointment=${payload.appointmentNo} doctor=${payload.doctorName} date=${payload.date} slot=${payload.timeSlot}`);
  } catch (err) {
    console.error('[REMINDER] listener error', err.message);
  }
});

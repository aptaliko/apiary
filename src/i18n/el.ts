// The Greek message catalogue. Every user-facing text in the app is a key here; components and
// actions name a key through the t function, and tests/i18n/catalogue.test.ts checks that each key exists.
export const el = {
  'app.name': 'Μελίσσια',

  'errors.UNEXPECTED': 'Κάτι δεν πήγε καλά. Δοκιμάστε ξανά σε λίγο.',
  'errors.NETWORK': 'Δεν ήταν δυνατή η σύνδεση με τον διακομιστή. Ελέγξτε τη σύνδεσή σας και δοκιμάστε ξανά.',
  'errors.UNAUTHENTICATED': 'Πρέπει να συνδεθείτε.',
  'errors.NOT_FOUND': 'Η εγγραφή δεν βρέθηκε. Ίσως έχει ήδη διαγραφεί.',

  'validation.required': 'Συμπληρώστε αυτό το πεδίο.',
  'validation.dateInvalid': 'Η ημερομηνία δεν είναι έγκυρη.',
  'validation.numberRange': 'Ο αριθμός πρέπει να είναι από {min} έως {max}.',
  'validation.hiveNameLength': 'Το όνομα πρέπει να έχει από 1 έως 40 χαρακτήρες.',
  'validation.kilogramsRange': 'Τα κιλά πρέπει να είναι από 0 έως 200.',
};

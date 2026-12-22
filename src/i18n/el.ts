// The Greek message catalogue. Every user-facing text in the app is a key here; components and
// actions name a key through the t function, and tests/i18n/catalogue.test.ts checks that each key exists.
export const el = {
  'app.name': 'Μελίσσια',
  'records.kilogramsShort': 'κ.',

  'hive.tabInspections': 'Έλεγχοι',
  'hive.tabHarvests': 'Τρύγοι',
  'hive.sections': 'Ενότητες μελισσιού',
  'hive.back': 'Όλα τα μελίσσια',
  'hive.edit': 'Επεξεργασία μελισσιού',
  'hive.save': 'Αποθήκευση',
  'hive.delete': 'Διαγραφή μελισσιού',
  'hive.deleteWarning': 'Θα διαγραφούν και όλοι οι έλεγχοι και οι τρύγοι αυτού του μελισσιού.',

  'records.newInspection': 'Νέος έλεγχος',
  'records.editInspection': 'Επεξεργασία ελέγχου',
  'records.edit': 'Επεξεργασία',
  'records.delete': 'Διαγραφή',
  'records.confirmDelete': 'Επιβεβαίωση διαγραφής',
  'records.cancel': 'Ακύρωση',
  'records.save': 'Αποθήκευση',
  'records.empty': 'Δεν υπάρχουν εγγραφές ακόμη.',
  'records.date': 'Ημερομηνία',
  'records.newHarvest': 'Νέος τρύγος',
  'records.editHarvest': 'Επεξεργασία τρύγου',
  'records.kilograms': 'Κιλά',

  'inspection.populationFrames': 'Πλαίσια πληθυσμού',
  'inspection.broodFrames': 'Πλαίσια γόνου',
  'inspection.foodSupply': 'Επάρκεια τροφών',
  'inspection.emptyFrames': 'Άχτιστα τελάρα',
  'inspection.queenAge': 'Ηλικία βασίλισσας',

  'hives.title': 'Τα μελίσσια μου',
  'hives.empty': 'Δεν υπάρχουν μελίσσια ακόμη.',
  'hives.nameLabel': 'Όνομα μελισσιού',
  'hives.add': 'Προσθήκη μελισσιού',

  'app.loading': 'Φόρτωση…',
  'app.backHome': 'Επιστροφή στην αρχική σελίδα',

  'auth.passwordLabel': 'Κωδικός',
  'auth.signIn': 'Είσοδος',
  'auth.wrongPassword': 'Ο κωδικός δεν είναι σωστός.',
  'auth.rateLimited': 'Πολλές προσπάθειες. Δοκιμάστε ξανά σε ένα λεπτό.',
  'auth.signOut': 'Αποσύνδεση',

  'page.notFound': 'Η σελίδα δεν βρέθηκε.',
  'page.retry': 'Δοκιμάστε ξανά',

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

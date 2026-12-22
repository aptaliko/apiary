// Command-line wrapper for the owner account. Run through `pnpm seed:owner` or
// `pnpm owner:set-password`, which read OWNER_PASSWORD from .env.local.
import { pool } from '@/db/client';
import {
  createOwner,
  OwnerExistsError,
  OwnerMissingError,
  PasswordLengthError,
  setOwnerPassword,
} from '@/lib/owner-account';

async function main(): Promise<number> {
  const command = process.argv[2];
  const password = process.env.OWNER_PASSWORD ?? '';
  try {
    if (command === 'seed') {
      await createOwner(password);
      console.log('Ο λογαριασμός δημιουργήθηκε.');
      return 0;
    }
    if (command === 'set-password') {
      await setOwnerPassword(password);
      console.log('Ο κωδικός αποθηκεύτηκε.');
      return 0;
    }
    console.error('Χρήση: seed ή set-password.');
    return 2;
  } catch (err) {
    if (err instanceof OwnerExistsError) {
      console.error('Ο λογαριασμός υπάρχει ήδη. Για νέο κωδικό: pnpm owner:set-password');
    } else if (err instanceof OwnerMissingError) {
      console.error('Δεν υπάρχει λογαριασμός. Εκτελέστε πρώτα: pnpm seed:owner');
    } else if (err instanceof PasswordLengthError) {
      console.error('Ο κωδικός πρέπει να έχει από 12 έως 128 χαρακτήρες (OWNER_PASSWORD στο .env.local).');
    } else {
      console.error('Η εντολή απέτυχε.');
    }
    return 1;
  } finally {
    await pool.end();
  }
}

main().then((code) => {
  process.exitCode = code;
});

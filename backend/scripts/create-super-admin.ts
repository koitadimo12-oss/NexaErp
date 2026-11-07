import 'reflect-metadata';
import { createInterface } from 'readline';
import * as argon2 from 'argon2';

import centralDataSource from '../src/data-source.central';
import { SuperAdmin } from '../src/platform-auth/super-admin.entity';

// Demande une information visible dans le terminal.
function ask(question: string): Promise<string> {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

// Demande un mot de passe sans afficher les caractères saisis.
function askHidden(question: string): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY) {
      reject(new Error('Ce script doit être exécuté dans un terminal interactif.'));
      return;
    }

    process.stdout.write(question);
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.setEncoding('utf8');

    let password = '';

    const cleanup = () => {
      process.stdin.removeListener('data', onData);
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdout.write('\n');
    };

    const onData = (chunk: string) => {
      for (const character of chunk) {
        if (character === '\u0003') {
          cleanup();
          reject(new Error('Opération annulée.'));
          return;
        }

        if (character === '\r' || character === '\n') {
          cleanup();
          resolve(password);
          return;
        }

        if (character === '\u007f' || character === '\b') {
          password = password.slice(0, -1);
          continue;
        }

        if (character >= ' ' && character <= '~') {
          password += character;
        }
      }
    };

    process.stdin.on('data', onData);
  });
}

async function bootstrapSuperAdmin() {
  let verrouAcquis = false;

  try {
    await centralDataSource.initialize();

    const verrou = await centralDataSource.query(
      "SELECT GET_LOCK('nexaerp_initial_super_admin', 10) AS acquired",
    );

    if (Number(verrou[0]?.acquired) !== 1) {
      throw new Error(
        'Impossible de sécuriser la création. Réessayez.',
      );
    }

    verrouAcquis = true;

    const repository =
      centralDataSource.getRepository(SuperAdmin);

    const nombreAdmins = await repository.count();

    if (nombreAdmins > 0) {
      throw new Error(
        'Un SUPER_ADMIN existe déjà. Création initiale refusée.',
      );
    }

    const name = await ask('Nom complet : ');
    const email = (await ask('Adresse email : ')).toLowerCase();

    if (!name || name.length > 150) {
      throw new Error('Nom invalide.');
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 150
    ) {
      throw new Error('Adresse email invalide.');
    }

    const password = await askHidden('Mot de passe : ');
    const confirmation = await askHidden(
      'Confirmer le mot de passe : ',
    );

    if (password !== confirmation) {
      throw new Error('Les mots de passe ne correspondent pas.');
    }

    if (
      password.length < 12 ||
      password.length > 128 ||
      !/[a-z]/.test(password) ||
      !/[A-Z]/.test(password) ||
      !/[0-9]/.test(password) ||
      !/[^a-zA-Z0-9]/.test(password)
    ) {
      throw new Error(
        'Mot de passe trop faible : 12 caractères minimum, avec majuscule, minuscule, chiffre et symbole.',
      );
    }

    const passwordHash = await argon2.hash(password, {
      type: argon2.argon2id,
    });

    const superAdmin = repository.create({
      name,
      email,
      passwordHash,
      isActive: true,
    });

    await repository.save(superAdmin);

    console.log('\nSUPER_ADMIN créé avec succès.');
    console.log(`Email : ${superAdmin.email}`);
    console.log('Mot de passe : enregistré sous forme de hash Argon2id.');
  } catch (error) {
    console.error(
      '\nErreur :',
      error instanceof Error ? error.message : error,
    );

    process.exitCode = 1;
  } finally {
    if (verrouAcquis && centralDataSource.isInitialized) {
      await centralDataSource.query(
        "SELECT RELEASE_LOCK('nexaerp_initial_super_admin')",
      );
    }

    if (centralDataSource.isInitialized) {
      await centralDataSource.destroy();
    }
  }
}

bootstrapSuperAdmin();
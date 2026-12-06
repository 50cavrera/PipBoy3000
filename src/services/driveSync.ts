import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User, signOut } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/drive.file');
provider.addScope('https://www.googleapis.com/auth/spreadsheets');

let cachedAccessToken: string | null = null;
let isSigningIn = false;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to get access token from Firebase Auth');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error) {
    console.error('Sign in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logout = async () => {
  await signOut(auth);
  cachedAccessToken = null;
};

// Google Drive Backup Operations
const BACKUP_FILENAME = 'pipboy_save_backup_v1.json';

export const saveBackupToDrive = async (gameState: any): Promise<string> => {
  const token = await getAccessToken();
  if (!token) throw new Error('No hay sesión activa de Google Drive');

  const fileContent = JSON.stringify(gameState, null, 2);
  const fileMetadata = {
    name: BACKUP_FILENAME,
    mimeType: 'application/json',
  };

  // 1. Search if backup already exists
  const searchRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=name='${BACKUP_FILENAME}' and trashed=false`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const searchData = await searchRes.json();
  const existingFile = searchData.files && searchData.files[0];

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(fileMetadata)], { type: 'application/json' }));
  form.append('file', new Blob([fileContent], { type: 'application/json' }));

  if (existingFile) {
    // Update existing file
    const updateRes = await fetch(
      `https://www.googleapis.com/upload/drive/v3/files/${existingFile.id}?uploadType=multipart`,
      {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      }
    );
    if (!updateRes.ok) throw new Error('Error al actualizar la copia de seguridad en Google Drive');
    return existingFile.id;
  } else {
    // Create new file
    const createRes = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart',
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: form,
      }
    );
    if (!createRes.ok) throw new Error('Error al crear la copia de seguridad en Google Drive');
    const createData = await createRes.json();
    return createData.id;
  }
};

export const loadBackupFromDrive = async (): Promise<any> => {
  const token = await getAccessToken();
  if (!token) throw new Error('No hay sesión activa de Google Drive');

  const searchRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=name='${BACKUP_FILENAME}' and trashed=false`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const searchData = await searchRes.json();
  const existingFile = searchData.files && searchData.files[0];

  if (!existingFile) {
    throw new Error('No se encontró ninguna copia de seguridad en tu Google Drive.');
  }

  const downloadRes = await fetch(
    `https://www.googleapis.com/drive/v3/files/${existingFile.id}?alt=media`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!downloadRes.ok) throw new Error('Error al descargar la copia de seguridad de Google Drive');
  return await downloadRes.json();
};

export const exportPipBoyToGoogleSheet = async (gameState: any): Promise<string> => {
  const token = await getAccessToken();
  if (!token) throw new Error('No hay sesión activa de Google Drive');

  const fileMetadata = {
    name: `Pip-Boy 3000 - AEY Elaboraciones (${new Date().toLocaleDateString()})`,
    mimeType: 'application/vnd.google-apps.spreadsheet',
  };

  const createRes = await fetch(
    'https://www.googleapis.com/drive/v3/files',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(fileMetadata),
    }
  );
  if (!createRes.ok) throw new Error('Error al crear la planilla de Google Sheets');
  const spreadsheetFile = await createRes.json();
  const spreadsheetId = spreadsheetFile.id;

  const transactionsRows = [
    ['FECHA', 'TIPO', 'DESCRIPCIÓN', 'MONTO (CHAPAS)'],
    ...(gameState.transactions || []).map((t: any) => [t.date, t.type, t.description, t.amountChapas])
  ];

  const recipesRows = [
    ['PRODUCTO', 'CATEGORÍA', 'NIVEL REQUERIDO', 'COSTO (CHAPAS)', 'VENTA (CHAPAS)', 'STOCK (DOCENAS)'],
    ...(gameState.recipes || []).map((r: any) => [r.name, r.category, r.requiredLevel, r.costChapas, r.sellPriceChapas, r.stockDozen])
  ];

  const statsRows = [
    ['EXPEDIENTE PIP-BOY 3000', 'VALOR'],
    ['Emprendimiento', 'AEY Elaboraciones (AEY Elab.)'],
    ['Caja Disponible (Líquido)', gameState.cash],
    ['Ganancia Neta Acumulada', gameState.netProfit],
    ['Moneda', '1 Chapa = $1,000 ARS']
  ];

  const valueRangeBody = {
    valueInputOption: 'USER_ENTERED',
    data: [
      { range: 'Hoja 1!A1', values: statsRows },
      { range: 'Inventario!A1', values: recipesRows },
      { range: 'Transacciones!A1', values: transactionsRows },
    ]
  };

  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(valueRangeBody),
    }
  );

  return `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;
};

import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { getInvoicesByDateLocal, getDb } from './LocalDbService';

export const exportDataAsJson = async (dateStr) => {
  try {
    const invoices = await getInvoicesByDateLocal(dateStr);
    
    if (invoices.length === 0) {
      alert('No data found for the selected date');
      return;
    }

    const dataToExport = {
      date: dateStr,
      exportTime: new Date().toISOString(),
      invoices: invoices
    };

    const fileName = `POS_Data_${dateStr}.json`;
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;

    await FileSystem.writeAsStringAsync(fileUri, JSON.stringify(dataToExport), {
      encoding: FileSystem.EncodingType.UTF8,
    });

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri);
    } else {
      alert('Sharing is not available on this device');
    }
  } catch (error) {
    console.error('Export Error:', error);
    alert('Failed to export data');
  }
};

export const pickAndImportFile = async () => {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/json',
      copyToCacheDirectory: true,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const fileUri = result.assets[0].uri;
      const content = await FileSystem.readAsStringAsync(fileUri);
      await importDataFromJson(content);
    }
  } catch (error) {
    console.error('Pick File Error:', error);
    alert('Error selecting file');
  }
};

export const importDataFromJson = async (jsonData) => {
  const db = getDb();
  try {
    const data = JSON.parse(jsonData);

    if (!data.invoices || !Array.isArray(data.invoices)) {
      throw new Error('Invalid data format');
    }

    // Use a transaction for better performance and data integrity
    await db.withTransactionAsync(async () => {
      for (const invoice of data.invoices) {
        // Check if invoice already exists (by a unique property if available,
        // or just insert if duplicates are handled by business logic)
        await db.runAsync(
          'INSERT INTO invoices (customer_name, total_amount, discount, date, items) VALUES (?, ?, ?, ?, ?)',
          [invoice.customer_name, invoice.total_amount, invoice.discount, invoice.date, invoice.items]
        );
      }
    });

    alert('Data imported successfully!');
  } catch (error) {
    console.error('Import Error:', error);
    alert('Failed to import data: ' + error.message);
  }
};

// Full Backup: exports products, customers, and all invoices in one file (disaster recovery)
export const exportFullBackup = async () => {
  try {
    const db = getDb();
    if (!db) {
      alert('Database is not ready yet');
      return;
    }

    const [products, customers, invoices] = await Promise.all([
      db.getAllAsync('SELECT * FROM products'),
      db.getAllAsync('SELECT * FROM customers'),
      db.getAllAsync('SELECT * FROM invoices'),
    ]);

    if (products.length === 0 && customers.length === 0 && invoices.length === 0) {
      alert('No data found to back up');
      return;
    }

    const dataToExport = {
      exportTime: new Date().toISOString(),
      products,
      customers,
      invoices,
    };

    const fileName = `POS_FullBackup_${Date.now()}.json`;
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;

    await FileSystem.writeAsStringAsync(fileUri, JSON.stringify(dataToExport), {
      encoding: FileSystem.EncodingType.UTF8,
    });

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri);
    } else {
      alert('Sharing is not available on this device');
    }
  } catch (error) {
    console.error('Full Backup Export Error:', error);
    alert('Failed to export full backup');
  }
};

export const pickAndImportFullBackup = async () => {
  try {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/json',
      copyToCacheDirectory: true,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const fileUri = result.assets[0].uri;
      const content = await FileSystem.readAsStringAsync(fileUri);
      await importFullBackupData(content);
    }
  } catch (error) {
    console.error('Pick Full Backup File Error:', error);
    alert('Error selecting backup file');
  }
};

export const importFullBackupData = async (jsonData) => {
  const db = getDb();
  try {
    const data = JSON.parse(jsonData);

    if (!Array.isArray(data.products) || !Array.isArray(data.customers) || !Array.isArray(data.invoices)) {
      throw new Error('Invalid backup file format');
    }

    await db.withTransactionAsync(async () => {
      for (const product of data.products) {
        const existing = await db.getAllAsync('SELECT id FROM products WHERE name = ?', [product.name]);
        if (existing.length === 0) {
          await db.runAsync(
            'INSERT INTO products (name, price, stock, category, image, barcode) VALUES (?, ?, ?, ?, ?, ?)',
            [product.name, product.price, product.stock, product.category || '', product.image || '', product.barcode || '']
          );
        }
      }

      for (const customer of data.customers) {
        const existing = await db.getAllAsync('SELECT id FROM customers WHERE phone = ?', [customer.phone]);
        if (existing.length === 0) {
          await db.runAsync(
            'INSERT INTO customers (name, phone, address, email) VALUES (?, ?, ?, ?)',
            [customer.name, customer.phone || '', customer.address || '', customer.email || '']
          );
        }
      }

      for (const invoice of data.invoices) {
        await db.runAsync(
          'INSERT INTO invoices (customer_name, total_amount, discount, date, items, invoice_type) VALUES (?, ?, ?, ?, ?, ?)',
          [invoice.customer_name, invoice.total_amount, invoice.discount, invoice.date, invoice.items, invoice.invoice_type || 'Cash Bill']
        );
      }
    });

    alert('Full backup restored successfully!');
  } catch (error) {
    console.error('Full Backup Import Error:', error);
    alert('Failed to restore backup: ' + error.message);
  }
};

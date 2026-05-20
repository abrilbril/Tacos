/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Usuario, Platillo, Pedido, DetallePedido, TaqueriaData, TipoPago } from '../types';

const DB_FILENAME = "Cat-Cos Taqueria DB";

/**
 * Searches the user's Google Drive for a spreadsheet named "Cat-Cos Taqueria DB".
 * If not found, creates one with the required sheets:
 * "Usuarios", "Platillos", "Pedidos", "Detalle_Pedidos"
 * and seeds initial default taco menus and an admin user.
 */
export async function findOrCreateSpreadsheet(accessToken: string): Promise<string> {
  try {
    // 1. Search for existing file
    const searchUrl = `https://www.googleapis.com/drive/v3/files?q=name='${encodeURIComponent(DB_FILENAME)}' and mimeType='application/vnd.google-apps.spreadsheet' and trashed=false`;
    const searchRes = await fetch(searchUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    
    if (!searchRes.ok) {
      throw new Error(`Google Drive search failed: ${await searchRes.text()}`);
    }
    
    const searchData = await searchRes.json();
    if (searchData.files && searchData.files.length > 0) {
      console.log("Found existing spreadsheet ID:", searchData.files[0].id);
      return searchData.files[0].id;
    }

    // 2. Not found, let's create a new Spreadsheet
    console.log("Database spreadsheet not found. Creating a new one in Google Drive...");
    const createUrl = "https://sheets.googleapis.com/v4/spreadsheets";
    const createRes = await fetch(createUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        properties: {
          title: DB_FILENAME,
        },
        sheets: [
          { properties: { title: "Usuarios" } },
          { properties: { title: "Platillos" } },
          { properties: { title: "Pedidos" } },
          { properties: { title: "Detalle_Pedidos" } },
        ],
      }),
    });

    if (!createRes.ok) {
      throw new Error(`Failed to create spreadsheet: ${await createRes.text()}`);
    }

    const newSheet = await createRes.json();
    const spreadsheetId = newSheet.spreadsheetId;
    console.log("Created spreadsheet successfully. ID:", spreadsheetId);

    // 3. Initialize headers & seed data
    await seedInitialData(accessToken, spreadsheetId);

    return spreadsheetId;
  } catch (error) {
    console.error("Error in findOrCreateSpreadsheet:", error);
    throw error;
  }
}

/**
 * Seeds tables with headers and initial menu items and admin user.
 */
async function seedInitialData(accessToken: string, spreadsheetId: string) {
  const seedBody = {
    valueInputOption: "USER_ENTERED",
    data: [
      {
        range: "Usuarios!A1:C2",
        values: [
          ["username", "password_hash", "role"],
          ["admin", "password123", "admin"], // Default admin account
        ],
      },
      {
        range: "Platillos!A1:D7",
        values: [
          ["platillo_id", "nombre", "descripcion", "precio"],
          ["platillo_1", "Taco al Pastor", "Taco al pastor tradicional con piña, cebolla picada, cilantro fresco y salsa en tortilla de maíz.", "22"],
          ["platillo_2", "Taco de Carnitas", "Taco de carnitas tiernas y jugosas (surtida / maciza) con cebolla y cilantro.", "25"],
          ["platillo_3", "Taco de Bistec", "Taco con bistec de res a la plancha recién hecho, con cebollas cambray asadas.", "24"],
          ["platillo_4", "Taco de Suadero", "Taco de suadero confitado crujiente por fuera y tierno por dentro.", "23"],
          ["platillo_5", "Taco de Barbacoa", "Taco elaborado con barbacoa de borrego cocida a fuego lento estilo Hidalgo.", "28"],
          ["platillo_6", "Taco Campechano", "La combinación clásica de bistec de res, chorizo dorado y trozos de chicharrón crujiente.", "26"],
        ],
      },
      {
        range: "Pedidos!A1:E1",
        values: [
          ["pedido_id", "username_fk", "fecha_hora", "tipo_pago", "total"],
        ],
      },
      {
        range: "Detalle_Pedidos!A1:E1",
        values: [
          ["detalle_id", "pedido_id_fk", "platillo_id_fk", "cantidad", "subtotal"],
        ],
      },
    ],
  };

  const batchUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`;
  const res = await fetch(batchUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(seedBody),
  });

  if (!res.ok) {
    throw new Error(`Failed to seed spreadsheet headers: ${await res.text()}`);
  }
  console.log("Spreadsheets seeded successfully!");
}

/**
 * Reads all rows from all sheets to build current TaqueriaData object.
 */
export async function getTaqueriaData(accessToken: string, spreadsheetId: string): Promise<TaqueriaData> {
  const ranges = ["Usuarios!A2:C500", "Platillos!A2:D200", "Pedidos!A2:E2000", "Detalle_Pedidos!A2:E5000"];
  const getUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchGet?${ranges.map(r => `ranges=${encodeURIComponent(r)}`).join("&")}`;
  const res = await fetch(getUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch spreadsheet tables: ${await res.text()}`);
  }

  const result = await res.json();
  const valueRanges = result.valueRanges || [];

  const usuarios: Usuario[] = [];
  const platillos: Platillo[] = [];
  const pedidos: Pedido[] = [];
  const detallePedidos: DetallePedido[] = [];

  // Parse Usuarios (Username, Password_Hash, Role)
  if (valueRanges[0] && valueRanges[0].values) {
    valueRanges[0].values.forEach((row: any[]) => {
      if (row[0]) {
        usuarios.push({
          username: row[0],
          password_hash: row[1] || "",
          role: (row[2] || "mesero") as "admin" | "mesero",
        });
      }
    });
  }

  // Parse Platillos (Platillo_id, Nombre, Descripcion, Precio)
  if (valueRanges[1] && valueRanges[1].values) {
    valueRanges[1].values.forEach((row: any[]) => {
      if (row[0]) {
        platillos.push({
          platillo_id: row[0],
          nombre: row[1] || "",
          descripcion: row[2] || "",
          precio: parseFloat(row[3] || "0"),
        });
      }
    });
  }

  // Parse Pedidos (Pedido_id, Username_fk, Fecha_hora, Tipo_pago, Total)
  if (valueRanges[2] && valueRanges[2].values) {
    valueRanges[2].values.forEach((row: any[]) => {
      if (row[0]) {
        pedidos.push({
          pedido_id: row[0],
          username_fk: row[1] || "",
          fecha_hora: row[2] || "",
          tipo_pago: (row[3] || "efectivo") as TipoPago,
          total: parseFloat(row[4] || "0"),
        });
      }
    });
  }

  // Parse Detalle_Pedidos (Detalle_id, Pedido_id_fk, Platillo_id_fk, Cantidad, Subtotal)
  if (valueRanges[3] && valueRanges[3].values) {
    valueRanges[3].values.forEach((row: any[]) => {
      if (row[0]) {
        detallePedidos.push({
          detalle_id: row[0],
          pedido_id_fk: row[1] || "",
          platillo_id_fk: row[2] || "",
          cantidad: parseInt(row[3] || "1", 10),
          subtotal: parseFloat(row[4] || "0"),
        });
      }
    });
  }

  return { usuarios, platillos, pedidos, detallePedidos };
}

/**
 * Appends a row to a Google Sheet.
 */
export async function appendRowToSheet(
  accessToken: string,
  spreadsheetId: string,
  range: string, // e.g. "Usuarios!A:C"
  values: any[]
): Promise<boolean> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      values: [values],
    }),
  });

  if (!res.ok) {
    console.error(`Failed to append row to ${range}:`, await res.text());
    return false;
  }
  return true;
}

/**
 * Overwrites entire contents of a sheet (good for editing/deleting items).
 */
export async function syncSheetData(
  accessToken: string,
  spreadsheetId: string,
  sheetName: string,
  headers: string[],
  rows: any[][]
): Promise<boolean> {
  const clearUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(sheetName)}!A:Z:clear`;
  const clearRes = await fetch(clearUrl, {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!clearRes.ok) {
    console.error(`Failed to clear sheet ${sheetName}:`, await clearRes.text());
    return false;
  }

  const writeUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(sheetName)}!A1?valueInputOption=USER_ENTERED`;
  const writeRes = await fetch(writeUrl, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      values: [headers, ...rows],
    }),
  });

  if (!writeRes.ok) {
    console.error(`Failed to write sheet ${sheetName}:`, await writeRes.text());
    return false;
  }

  return true;
}

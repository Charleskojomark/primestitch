import { neon } from "@neondatabase/serverless";

const databaseUrl =
  process.env.DATABASE_URL ||
  "postgresql://neondb_owner:npg_4kbHBEsIz1xO@ep-dry-river-bdw9bv06-pooler.c-8.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

export const sql = neon(databaseUrl);

// ORDERS
export async function getOrders() {
  const orders = await sql`
    SELECT * FROM orders ORDER BY created_at DESC;
  `;
  const items = await sql`
    SELECT * FROM order_items;
  `;
  const histories = await sql`
    SELECT * FROM order_status_history ORDER BY timestamp ASC;
  `;

  return orders.map((o: any) => ({
    id: o.id,
    userId: o.user_id,
    customerName: o.customer_name,
    customerPhone: o.customer_phone,
    customerEmail: o.customer_email,
    deliveryAddress: o.delivery_address,
    deliveryState: o.delivery_state,
    deliveryLga: o.delivery_lga,
    status: o.status,
    guaranteedDeliveryDate: o.guaranteed_delivery_date,
    totalAmount: Number(o.total_amount),
    depositAmount: Number(o.deposit_amount),
    paymentStatus: o.payment_status,
    assignedTailorId: o.assigned_tailor_id,
    assignedTailorName: o.assigned_tailor_name,
    notes: o.notes,
    isLate: o.is_late,
    isAtRisk: o.is_at_risk,
    createdAt: o.created_at,
    items: items
      .filter((it: any) => it.order_id === o.id)
      .map((it: any) => ({
        id: it.id,
        designId: it.design_id,
        designName: it.design_name,
        fabricId: it.fabric_id,
        fabricName: it.fabric_name,
        colorName: it.color_name,
        colorHex: it.color_hex,
        quantity: it.quantity,
        unitPrice: Number(it.unit_price),
        measurements: it.measurements,
      })),
    history: histories
      .filter((h: any) => h.order_id === o.id)
      .map((h: any) => ({
        stage: h.stage,
        timestamp: h.timestamp
          ? new Date(h.timestamp).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })
          : "Recent",
        note: h.notes || "Stage milestone verified",
        actorName: "Master Atelier",
      })),
    statusHistory: histories
      .filter((h: any) => h.order_id === o.id)
      .map((h: any) => ({
        stage: h.stage,
        timestamp: h.timestamp,
        notes: h.notes,
      })),
  }));
}

export async function getOrderById(id: string) {
  const normalizedId = id.startsWith("#") ? id : `#${id}`;
  const rawOrders = await sql`
    SELECT * FROM orders WHERE id = ${normalizedId} OR id = ${id} LIMIT 1;
  `;
  if (!rawOrders.length) return null;
  const o = rawOrders[0];

  const items = await sql`
    SELECT * FROM order_items WHERE order_id = ${o.id};
  `;
  const history = await sql`
    SELECT * FROM order_status_history WHERE order_id = ${o.id} ORDER BY timestamp ASC;
  `;

  return {
    id: o.id,
    userId: o.user_id,
    customerName: o.customer_name,
    customerPhone: o.customer_phone,
    customerEmail: o.customer_email,
    deliveryAddress: o.delivery_address,
    deliveryState: o.delivery_state,
    deliveryLga: o.delivery_lga,
    status: o.status,
    guaranteedDeliveryDate: o.guaranteed_delivery_date,
    totalAmount: Number(o.total_amount),
    depositAmount: Number(o.deposit_amount),
    paymentStatus: o.payment_status,
    assignedTailorId: o.assigned_tailor_id,
    assignedTailorName: o.assigned_tailor_name,
    notes: o.notes,
    isLate: o.is_late,
    isAtRisk: o.is_at_risk,
    createdAt: o.created_at,
    items: items.map((it: any) => ({
      id: it.id,
      designId: it.design_id,
      designName: it.design_name,
      fabricId: it.fabric_id,
      fabricName: it.fabric_name,
      colorName: it.color_name,
      colorHex: it.color_hex,
      quantity: it.quantity,
      unitPrice: Number(it.unit_price),
      measurements: it.measurements,
    })),
    history: history.map((h: any) => ({
      stage: h.stage,
      timestamp: h.timestamp
        ? new Date(h.timestamp).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "Recent",
      note: h.notes || "Stage milestone verified",
      actorName: "Master Atelier",
    })),
    statusHistory: history.map((h: any) => ({
      stage: h.stage,
      timestamp: h.timestamp,
      notes: h.notes,
    })),
  };
}

export async function createOrder(data: any) {
  const id = data.id || `#PS-${Math.floor(1000 + Math.random() * 9000)}`;

  await sql`
    INSERT INTO orders (
      id, user_id, customer_name, customer_phone, customer_email,
      delivery_address, delivery_state, delivery_lga, status,
      guaranteed_delivery_date, total_amount, deposit_amount,
      payment_status, assigned_tailor_id, assigned_tailor_name,
      notes, is_late, is_at_risk
    ) VALUES (
      ${id},
      ${data.userId || null},
      ${data.customerName},
      ${data.customerPhone},
      ${data.customerEmail || null},
      ${data.deliveryAddress},
      ${data.deliveryState},
      ${data.deliveryLga},
      ${data.status || "Measurement Intake"},
      ${new Date(data.guaranteedDeliveryDate).toISOString()},
      ${data.totalAmount},
      ${data.depositAmount || data.totalAmount * 0.6},
      ${data.paymentStatus || "deposit_paid"},
      ${data.assignedTailorId || "tl-01"},
      ${data.assignedTailorName || "Master Tunde Balogun"},
      ${data.notes || null},
      ${data.isLate || false},
      ${data.isAtRisk || false}
    );
  `;

  // Insert items
  if (data.items && Array.isArray(data.items)) {
    for (const it of data.items) {
      const itemId = it.id || `item-${Math.floor(100000 + Math.random() * 900000)}`;
      await sql`
        INSERT INTO order_items (
          id, order_id, design_id, design_name, fabric_id,
          fabric_name, color_name, color_hex, quantity,
          unit_price, measurements
        ) VALUES (
          ${itemId},
          ${id},
          ${it.designId || "senator-01"},
          ${it.designName || "Executive Senator Suit"},
          ${it.fabricId || "fab-01"},
          ${it.fabricName || "Super 140s Cashmere Wool"},
          ${it.colorName || "Midnight Navy"},
          ${it.colorHex || "#0B1528"},
          ${it.quantity || 1},
          ${it.unitPrice || 65000},
          ${it.measurements ? JSON.stringify(it.measurements) : null}
        );
      `;
    }
  }

  // Initial stage history
  await sql`
    INSERT INTO order_status_history (
      id, order_id, stage, notes
    ) VALUES (
      ${`hist-${Date.now()}`},
      ${id},
      ${data.status || "Received"},
      ${"Order confirmed and entered custom made production pipeline."}
    );
  `;

  return getOrderById(id);
}

export async function updateOrderStatus(orderId: string, stage: string, notes?: string) {
  const normalizedId = orderId.startsWith("#") ? orderId : `#${orderId}`;

  await sql`
    UPDATE orders
    SET status = ${stage}, updated_at = NOW()
    WHERE id = ${normalizedId} OR id = ${orderId};
  `;

  await sql`
    INSERT INTO order_status_history (id, order_id, stage, notes)
    VALUES (${`hist-${Date.now()}`}, ${normalizedId}, ${stage}, ${notes || null});
  `;

  return getOrderById(normalizedId);
}

export async function assignTailor(orderId: string, tailorId: string, tailorName: string) {
  const normalizedId = orderId.startsWith("#") ? orderId : `#${orderId}`;

  await sql`
    UPDATE orders
    SET assigned_tailor_id = ${tailorId}, assigned_tailor_name = ${tailorName}, updated_at = NOW()
    WHERE id = ${normalizedId} OR id = ${orderId};
  `;

  return getOrderById(normalizedId);
}

// BOOKINGS
export async function getBookings() {
  const rows = await sql`
    SELECT * FROM bookings ORDER BY created_at DESC;
  `;

  return rows.map((b: any) => ({
    id: b.id,
    userId: b.user_id,
    customerName: b.customer_name,
    customerPhone: b.customer_phone,
    address: b.address,
    area: b.area,
    state: b.state,
    venueType: b.venue_type,
    date: b.date,
    timeSlot: b.time_slot,
    status: b.status,
    measurerId: b.measurer_id,
    measurerName: b.measurer_name,
    recordedMeasurements: b.recorded_measurements,
    notes: b.notes,
    createdAt: b.created_at,
  }));
}

export async function createBooking(data: any) {
  const id = data.id || `BK-${Math.floor(100 + Math.random() * 900)}`;

  await sql`
    INSERT INTO bookings (
      id, user_id, customer_name, customer_phone, address,
      area, state, venue_type, date, time_slot,
      status, measurer_id, measurer_name, notes
    ) VALUES (
      ${id},
      ${data.userId || null},
      ${data.customerName},
      ${data.customerPhone},
      ${data.address},
      ${data.area},
      ${data.state},
      ${data.venueType || "home"},
      ${data.date},
      ${data.timeSlot},
      ${data.status || "scheduled"},
      ${data.measurerId || "ms-01"},
      ${data.measurerName || "Segun Adeleke"},
      ${data.notes || null}
    );
  `;

  const rows = await sql`SELECT * FROM bookings WHERE id = ${id} LIMIT 1;`;
  return rows[0];
}

export async function updateBooking(id: string, updates: any) {
  if (updates.status && updates.recordedMeasurements) {
    await sql`
      UPDATE bookings
      SET status = ${updates.status},
          recorded_measurements = ${JSON.stringify(updates.recordedMeasurements)},
          notes = ${updates.notes || null},
          updated_at = NOW()
      WHERE id = ${id};
    `;
  } else if (updates.status) {
    await sql`
      UPDATE bookings
      SET status = ${updates.status}, updated_at = NOW()
      WHERE id = ${id};
    `;
  } else if (updates.measurerId) {
    await sql`
      UPDATE bookings
      SET measurer_id = ${updates.measurerId}, measurer_name = ${updates.measurerName}, updated_at = NOW()
      WHERE id = ${id};
    `;
  }

  const rows = await sql`SELECT * FROM bookings WHERE id = ${id} LIMIT 1;`;
  return rows[0];
}

// STAFF
export async function getStaff() {
  const rows = await sql`
    SELECT * FROM staff WHERE active = TRUE ORDER BY id ASC;
  `;

  return rows.map((s: any) => ({
    id: s.id,
    name: s.name,
    role: s.role.toLowerCase(),
    email: s.email,
    phone: s.phone,
    area: s.area,
    active: s.active,
  }));
}

// DESIGNS (Garment Lookbook Catalog synced with Cloudinary & Neon DB)
export async function getDesigns() {
  const rows = await sql`
    SELECT * FROM designs ORDER BY updated_at DESC, created_at DESC;
  `;

  return rows.map((d: any) => ({
    id: d.id,
    slug: d.slug || d.id,
    name: d.name,
    styleCode: d.style_code,
    category: d.category,
    startingPrice: Number(d.starting_price),
    description: d.description || "",
    heroImage: d.hero_image,
    imageAlt: d.image_alt || d.name,
    imageDimensions: d.image_dimensions || "1200 × 1600 px (3:4)",
    videoUrl: d.video_url || undefined,
    standardLeadDays: Number(d.standard_lead_days || 7),
    featured: d.featured !== false,
    fabrics: Array.isArray(d.fabrics)
      ? d.fabrics
      : typeof d.fabrics === "string"
      ? (() => {
          try {
            return JSON.parse(d.fabrics);
          } catch {
            return [];
          }
        })()
      : [],
    availableColors: Array.isArray(d.available_colors)
      ? d.available_colors
      : typeof d.available_colors === "string"
      ? (() => {
          try {
            return JSON.parse(d.available_colors);
          } catch {
            return [];
          }
        })()
      : [],
    createdAt: d.created_at,
  }));
}

export async function createDesign(data: any) {
  const id = data.id || `des-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
  const slug = data.slug || id;
  const standardLeadDays = Number(data.standardLeadDays || 7);
  const startingPrice = Number(data.startingPrice || 55000);
  const featured = data.featured !== false;

  await sql`
    INSERT INTO designs (
      id, slug, name, style_code, category, starting_price,
      description, hero_image, image_alt, image_dimensions,
      video_url, standard_lead_days, featured, fabrics, available_colors
    ) VALUES (
      ${id},
      ${slug},
      ${data.name},
      ${data.styleCode || null},
      ${data.category || "Traditional"},
      ${startingPrice},
      ${data.description || null},
      ${data.heroImage},
      ${data.imageAlt || null},
      ${data.imageDimensions || "1200 × 1600 px (3:4)"},
      ${data.videoUrl || null},
      ${standardLeadDays},
      ${featured},
      ${JSON.stringify(data.fabrics || [])},
      ${JSON.stringify(data.availableColors || [])}
    )
    ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name,
      style_code = EXCLUDED.style_code,
      category = EXCLUDED.category,
      starting_price = EXCLUDED.starting_price,
      description = EXCLUDED.description,
      hero_image = EXCLUDED.hero_image,
      video_url = EXCLUDED.video_url,
      updated_at = NOW();
  `;

  const rows = await sql`SELECT * FROM designs WHERE id = ${id} LIMIT 1;`;
  return rows[0];
}

export async function createBatchDesigns(designsList: any[]) {
  const results = [];
  for (const item of designsList) {
    const created = await createDesign(item);
    results.push(created);
  }
  return results;
}

// SAVED MEASUREMENT PROFILES
function normalizePhoneTail(phone?: string | null): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 7) return null;
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

function hasAnyMeasurementValue(m: any): boolean {
  if (!m || typeof m !== "object") return false;
  const numericKeys = [
    "chest",
    "shoulder",
    "sleeveLength",
    "neck",
    "waist",
    "trouserLength",
    "hips",
    "bicep",
    "thigh",
  ];
  return numericKeys.some((k) => typeof m[k] === "number" && !Number.isNaN(m[k]) && m[k] > 0);
}

function formatIsoDateLabel(d: any): string | undefined {
  if (!d) return undefined;
  const parsed = new Date(d);
  if (isNaN(parsed.getTime())) return String(d);
  return parsed.toISOString().split("T")[0];
}

function normalizeMeasurementPayload(raw: any, extras?: { recordedAt?: string; verifiedBy?: string }) {
  if (!raw || typeof raw !== "object") return null;
  const parsedObj = typeof raw === "string" ? JSON.parse(raw) : raw;
  const result: Record<string, any> = {
    unit: parsedObj.unit === "cm" ? "cm" : "in",
  };
  const numMap: [string, string][] = [
    ["chest", "chest"],
    ["shoulder", "shoulder"],
    ["sleeveLength", "sleeve_length"],
    ["neck", "neck"],
    ["waist", "waist"],
    ["trouserLength", "trouser_length"],
    ["hips", "hips"],
    ["bicep", "bicep"],
    ["thigh", "thigh"],
  ];
  for (const [camelKey, snakeKey] of numMap) {
    const rawVal = parsedObj[camelKey] ?? parsedObj[snakeKey];
    if (rawVal !== null && rawVal !== undefined && rawVal !== "") {
      const n = Number(rawVal);
      if (!Number.isNaN(n) && n > 0) result[camelKey] = n;
    }
  }
  if (parsedObj.notes) result.notes = parsedObj.notes;
  const recordedAt = extras?.recordedAt || parsedObj.recordedAt;
  if (recordedAt) result.recordedAt = recordedAt;
  const verifiedBy = extras?.verifiedBy || parsedObj.verifiedBy;
  if (verifiedBy) result.verifiedBy = verifiedBy;

  return hasAnyMeasurementValue(result) ? result : null;
}

export async function getSavedMeasurementProfile(params: {
  clerkId?: string | null;
  email?: string | null;
  phone?: string | null;
}) {
  const cleanClerkId = params.clerkId?.trim() || null;
  const cleanEmail = params.email?.trim().toLowerCase() || null;
  const phoneTail = normalizePhoneTail(params.phone);

  if (!cleanClerkId && !cleanEmail && !phoneTail) {
    return { found: false as const };
  }

  // 1. Direct saved measurement profile in `measurements` joined with `users`
  const directRows = await sql`
    SELECT
      m.*,
      u.name AS user_name,
      u.email AS user_email,
      u.phone AS user_phone
    FROM measurements m
    LEFT JOIN users u ON m.user_id = u.id
    WHERE
      (${cleanClerkId}::text IS NOT NULL AND u.clerk_id = ${cleanClerkId})
      OR (${cleanEmail}::text IS NOT NULL AND (LOWER(COALESCE(m.customer_email, '')) = ${cleanEmail} OR LOWER(COALESCE(u.email, '')) = ${cleanEmail}))
      OR (${phoneTail}::text IS NOT NULL AND (
        RIGHT(REGEXP_REPLACE(COALESCE(m.customer_phone, ''), '\D', '', 'g'), 10) = ${phoneTail}
        OR RIGHT(REGEXP_REPLACE(COALESCE(u.phone, ''), '\D', '', 'g'), 10) = ${phoneTail}
      ))
    ORDER BY m.updated_at DESC
    LIMIT 1;
  `;

  if (directRows.length > 0) {
    const row = directRows[0];
    const recordedAt = formatIsoDateLabel(row.verified_at || row.updated_at);
    const measurements = normalizeMeasurementPayload(row, {
      recordedAt,
      verifiedBy: "Saved Fit Profile",
    });
    if (measurements) {
      return {
        found: true as const,
        profile: {
          name: row.user_name || "",
          phone: row.customer_phone || row.user_phone || params.phone || "",
          email: row.customer_email || row.user_email || params.email || "",
          measurements,
          lastMeasuredDate: recordedAt || "",
          source: "measurements_table" as const,
        },
      };
    }
  }

  // 2. Completed doorstep fitting booking with recorded measurements
  if (cleanClerkId || phoneTail) {
    const bookingRows = await sql`
      SELECT b.*
      FROM bookings b
      LEFT JOIN users u ON b.user_id = u.id
      WHERE b.recorded_measurements IS NOT NULL
        AND (
          (${cleanClerkId}::text IS NOT NULL AND u.clerk_id = ${cleanClerkId})
          OR (${phoneTail}::text IS NOT NULL AND RIGHT(REGEXP_REPLACE(COALESCE(b.customer_phone, ''), '\D', '', 'g'), 10) = ${phoneTail})
        )
      ORDER BY b.updated_at DESC
      LIMIT 1;
    `;

    if (bookingRows.length > 0) {
      const b = bookingRows[0];
      const recordedAt = b.date || formatIsoDateLabel(b.updated_at);
      const measurements = normalizeMeasurementPayload(b.recorded_measurements, {
        recordedAt,
        verifiedBy: b.measurer_name || "PrimeStitch Doorstep Measurer",
      });
      if (measurements) {
        return {
          found: true as const,
          profile: {
            name: b.customer_name || "",
            phone: b.customer_phone || "",
            email: params.email || "",
            measurements,
            lastMeasuredDate: recordedAt || "",
            source: "booking" as const,
          },
        };
      }
    }
  }

  // 3. Past custom orders that already recorded verified item measurements
  const orderRows = await sql`
    SELECT
      o.customer_name,
      o.customer_phone,
      o.customer_email,
      o.assigned_tailor_name,
      o.created_at,
      oi.measurements
    FROM orders o
    INNER JOIN order_items oi ON oi.order_id = o.id
    LEFT JOIN users u ON o.user_id = u.id
    WHERE oi.measurements IS NOT NULL
      AND (
        (${cleanClerkId}::text IS NOT NULL AND u.clerk_id = ${cleanClerkId})
        OR (${cleanEmail}::text IS NOT NULL AND LOWER(COALESCE(o.customer_email, '')) = ${cleanEmail})
        OR (${phoneTail}::text IS NOT NULL AND RIGHT(REGEXP_REPLACE(COALESCE(o.customer_phone, ''), '\D', '', 'g'), 10) = ${phoneTail})
      )
    ORDER BY o.created_at DESC
    LIMIT 1;
  `;

  if (orderRows.length > 0) {
    const o = orderRows[0];
    const recordedAt = formatIsoDateLabel(o.created_at);
    const measurements = normalizeMeasurementPayload(o.measurements, {
      recordedAt,
      verifiedBy: o.assigned_tailor_name || "Previous Order Profile",
    });
    if (measurements) {
      return {
        found: true as const,
        profile: {
          name: o.customer_name || "",
          phone: o.customer_phone || "",
          email: o.customer_email || "",
          measurements,
          lastMeasuredDate: recordedAt || "",
          source: "order" as const,
        },
      };
    }
  }

  return { found: false as const };
}

export async function upsertSavedMeasurementProfile(input: {
  clerkId?: string | null;
  email?: string | null;
  phone?: string | null;
  name?: string | null;
  measurements: any;
  verifiedBy?: string | null;
}) {
  const normalized = normalizeMeasurementPayload(input.measurements, {
    recordedAt: formatIsoDateLabel(new Date()),
    verifiedBy: input.verifiedBy || input.measurements?.verifiedBy || "Customer Fit Profile",
  });
  if (!normalized) return null;

  const cleanClerkId = input.clerkId?.trim() || null;
  const cleanEmail = input.email?.trim().toLowerCase() || null;
  const cleanPhone = input.phone?.trim() || null;
  const phoneTail = normalizePhoneTail(cleanPhone);
  const cleanName = input.name?.trim() || null;

  if (!cleanClerkId && !cleanEmail && !phoneTail) {
    return null;
  }

  // Find or create user record to bind `measurements.user_id` cleanly
  const existingUsers = await sql`
    SELECT id FROM users
    WHERE
      (${cleanClerkId}::text IS NOT NULL AND clerk_id = ${cleanClerkId})
      OR (${cleanEmail}::text IS NOT NULL AND LOWER(COALESCE(email, '')) = ${cleanEmail})
      OR (${phoneTail}::text IS NOT NULL AND RIGHT(REGEXP_REPLACE(COALESCE(phone, ''), '\D', '', 'g'), 10) = ${phoneTail})
    LIMIT 1;
  `;

  let userId: string;
  if (existingUsers.length > 0) {
    userId = existingUsers[0].id;
    await sql`
      UPDATE users
      SET
        clerk_id = COALESCE(${cleanClerkId}, clerk_id),
        email = COALESCE(${cleanEmail}, email),
        name = COALESCE(${cleanName}, name),
        phone = COALESCE(${cleanPhone}, phone),
        updated_at = NOW()
      WHERE id = ${userId};
    `;
  } else {
    userId = cleanClerkId
      ? `usr-${cleanClerkId.slice(-16)}`
      : phoneTail
      ? `usr-${phoneTail}`
      : `usr-${Date.now()}`;
    await sql`
      INSERT INTO users (id, clerk_id, email, name, phone, role)
      VALUES (${userId}, ${cleanClerkId}, ${cleanEmail}, ${cleanName}, ${cleanPhone}, 'CUSTOMER')
      ON CONFLICT (id) DO UPDATE SET
        clerk_id = COALESCE(EXCLUDED.clerk_id, users.clerk_id),
        email = COALESCE(EXCLUDED.email, users.email),
        name = COALESCE(EXCLUDED.name, users.name),
        phone = COALESCE(EXCLUDED.phone, users.phone),
        updated_at = NOW();
    `;
  }

  const measId = `meas-${userId}`;
  await sql`
    INSERT INTO measurements (
      id, user_id, customer_phone, customer_email, unit,
      chest, shoulder, sleeve_length, neck, waist,
      trouser_length, hips, bicep, thigh, verified_at, notes
    ) VALUES (
      ${measId},
      ${userId},
      ${cleanPhone},
      ${cleanEmail},
      ${normalized.unit || "in"},
      ${normalized.chest ?? null},
      ${normalized.shoulder ?? null},
      ${normalized.sleeveLength ?? null},
      ${normalized.neck ?? null},
      ${normalized.waist ?? null},
      ${normalized.trouserLength ?? null},
      ${normalized.hips ?? null},
      ${normalized.bicep ?? null},
      ${normalized.thigh ?? null},
      NOW(),
      ${normalized.notes || null}
    )
    ON CONFLICT (user_id) DO UPDATE SET
      customer_phone = COALESCE(EXCLUDED.customer_phone, measurements.customer_phone),
      customer_email = COALESCE(EXCLUDED.customer_email, measurements.customer_email),
      unit = EXCLUDED.unit,
      chest = COALESCE(EXCLUDED.chest, measurements.chest),
      shoulder = COALESCE(EXCLUDED.shoulder, measurements.shoulder),
      sleeve_length = COALESCE(EXCLUDED.sleeve_length, measurements.sleeve_length),
      neck = COALESCE(EXCLUDED.neck, measurements.neck),
      waist = COALESCE(EXCLUDED.waist, measurements.waist),
      trouser_length = COALESCE(EXCLUDED.trouser_length, measurements.trouser_length),
      hips = COALESCE(EXCLUDED.hips, measurements.hips),
      bicep = COALESCE(EXCLUDED.bicep, measurements.bicep),
      thigh = COALESCE(EXCLUDED.thigh, measurements.thigh),
      verified_at = NOW(),
      notes = COALESCE(EXCLUDED.notes, measurements.notes),
      updated_at = NOW();
  `;

  return {
    name: cleanName || "",
    phone: cleanPhone || "",
    email: cleanEmail || "",
    measurements: normalized,
    lastMeasuredDate: formatIsoDateLabel(new Date()) || "",
  };
}

const VALID_ROLES = new Set(['AppAdmin', 'AppUser', 'Verifier']);

function superAdminEmails() {
  return (process.env.BRSR_SUPERADMIN_EMAILS || '').split(',').map((email) => email.trim().toLowerCase()).filter(Boolean);
}

async function resolveUser(email, projectId) {
  const { db } = require('./firebaseAdmin').getServices(projectId);
  if (superAdminEmails().includes(email)) return { found: true, isSuperAdmin: true };

  const userSnapshot = await db.collection('users').doc(email).get();
  if (!userSnapshot.exists) return { found: false };
  const user = userSnapshot.data();
  const tenantIds = Array.isArray(user.tenantIds) ? user.tenantIds.filter((id) => typeof id === 'string' && id.trim()) : [];

  for (const tenantId of tenantIds) {
    const [tenantSnapshot, status, role] = await Promise.all([
      db.collection('Tenants').doc(tenantId).get(),
      Promise.resolve(user.tenantStatuses?.[tenantId] || 'active'),
      Promise.resolve(user.tenantRoles?.[tenantId] || 'AppUser'),
    ]);
    if (!tenantSnapshot.exists) continue;
    const tenant = tenantSnapshot.data();
    if (tenant.status && String(tenant.status).toLowerCase() !== 'active') continue;
    if (tenant.applications?.brsr === false) continue;
    if (String(status).toLowerCase() !== 'active' || !VALID_ROLES.has(role)) continue;
    return { found: true, isSuperAdmin: false };
  }
  return { found: false };
}

async function mintLoginToken(email, projectId) {
  const { auth } = require('./firebaseAdmin').getServices(projectId);
  let user;
  try {
    user = await auth.getUserByEmail(email);
  } catch (error) {
    if (error.code !== 'auth/user-not-found') throw error;
    user = await auth.createUser({ email, emailVerified: true });
  }
  return auth.createCustomToken(user.uid);
}

module.exports = { resolveUser, mintLoginToken };

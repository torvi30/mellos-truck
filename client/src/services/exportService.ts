import { fetchCompanyById } from './companyService';
import { fetchCompanyUsers } from './userService';

/**
 * Generates and triggers browser download of a sanitized JSON backup of tenant data.
 */
export async function exportTenantDataAsJson(companyId: string, userEmail: string): Promise<void> {
  const [company, users] = await Promise.all([
    fetchCompanyById(companyId),
    fetchCompanyUsers(companyId),
  ]);

  const exportPayload = {
    metadata: {
      exportedAt: new Date().toISOString(),
      exportedBy: userEmail,
      tenantId: companyId,
      version: '1.0.0',
    },
    company,
    users: users.map((u) => ({
      uid: u.uid,
      email: u.email,
      displayName: u.displayName,
      role: u.role,
      companyId: u.companyId,
      createdAt: u.createdAt,
    })),
  };

  const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
    JSON.stringify(exportPayload, null, 2)
  )}`;

  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', jsonString);
  downloadAnchor.setAttribute('download', `tenant_${companyId}_backup_${Date.now()}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

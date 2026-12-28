export function validEmail(email: string) {
  if (email.length > 254) return false
  const [local, domain, extra] = email.split('@')
  return extra === undefined && !!local && !!domain && local.length <= 64 &&
    /^[a-z0-9!#$%&'*+\/=?^_`{|}~.-]+$/i.test(local) &&
    !local.startsWith('.') && !local.endsWith('.') && !local.includes('..') &&
    domain.includes('.') && domain.split('.').every(part =>
      /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(part))
}

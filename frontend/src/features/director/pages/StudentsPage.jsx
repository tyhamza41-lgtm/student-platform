import { useEffect, useMemo, useState } from 'react'
import { Alert, Badge, Button, Card, ConfirmDialog, EmptyState, Input, Select, Table } from '../../../components/ui'
import { getUserRoleLabel, isRepresentative } from '../../../constants/navigation'
import { USER_ROLES } from '../../../constants/roles'
import { useAuth } from '../../../context/AuthContext'
import { useTranslation } from '../../../context/PreferencesContext'
import * as directorService from '../director.service'
import DirectorPageHeader from '../components/DirectorPageHeader'

function getAffiliation(user, classesById) {
  if (user.role === USER_ROLES.ASSOCIATION) {
    return 'Association account'
  }
  return classesById.get(user.classId) || 'Unassigned'
}

function getRoleFilterValue(user) {
  if (user.role === USER_ROLES.ASSOCIATION) return 'ASSOCIATION'
  return isRepresentative(user) ? 'REPRESENTATIVE' : 'STUDENT'
}

function StudentsPage() {
  const { currentUser } = useAuth()
  const t = useTranslation()
  const [users, setUsers] = useState([])
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [reload, setReload] = useState(0)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let active = true
    async function loadUsers() {
      setLoading(true)
      setError('')
      try {
        const [userRecords, classRecords] = await Promise.all([
          directorService.getUsers(currentUser.id),
          directorService.getClasses(currentUser.id),
        ])
        if (active) {
          setUsers(userRecords.sort((a, b) => a.name.localeCompare(b.name)))
          setClasses(classRecords)
        }
      } catch (loadError) {
        if (active) setError(loadError.message || 'User accounts could not be loaded.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadUsers()
    return () => { active = false }
  }, [currentUser.id, reload])

  const classesById = useMemo(
    () => new Map(classes.map((studentClass) => [studentClass.id, studentClass.name])),
    [classes],
  )
  const visibleUsers = users.filter((user) => {
    const matchesSearch = `${user.name} ${user.email}`.toLowerCase().includes(search.toLowerCase())
    const matchesRole = roleFilter === 'ALL' || getRoleFilterValue(user) === roleFilter
    return matchesSearch && matchesRole
  })

  async function handleDeleteUser() {
    if (!deleteTarget) return
    setDeleting(true)
    setActionError('')
    setSuccess('')
    try {
      await directorService.deleteUser(deleteTarget.id, currentUser.id)
      setUsers((current) => current.filter((user) => user.id !== deleteTarget.id))
      setSuccess(t('{name}’s account was deleted.', { name: deleteTarget.name }))
    } catch (deleteError) {
      setActionError(deleteError.message || 'The user account could not be deleted.')
    } finally {
      setDeleting(false)
      setDeleteTarget(null)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <DirectorPageHeader
        title={t('User Deletion')}
        description={t('Search student, representative, and association accounts and delete eligible users.')}
      />

      {error && (
        <Alert
          variant="danger"
          title={t('Users unavailable')}
          action={<Button size="sm" variant="outline" onClick={() => setReload((count) => count + 1)}>{t('Try again')}</Button>}
        >
          {t(error)}
        </Alert>
      )}
      {actionError && <Alert variant="danger" onClose={() => setActionError('')}>{t(actionError)}</Alert>}
      {success && <Alert variant="success" onClose={() => setSuccess('')}>{t(success)}</Alert>}

      <Card className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Input
          label={t('Search users')}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('Name or email')}
        />
        <Select
          label={t('User type')}
          value={roleFilter}
          onChange={(event) => setRoleFilter(event.target.value)}
          options={[
            { value: 'ALL', label: t('All users') },
            { value: 'STUDENT', label: t('Students') },
            { value: 'REPRESENTATIVE', label: t('Class Representatives') },
            { value: 'ASSOCIATION', label: t('Associations') },
          ]}
        />
      </Card>

      {loading ? (
        <Card role="status" className="text-sm text-slate-500">{t('Loading users…')}</Card>
      ) : !error && visibleUsers.length === 0 ? (
        <Card><EmptyState title={t('No users found')} description={t('Try a different search or user type filter.')} /></Card>
      ) : !error && (
        <Table
          aria-label={t('User accounts')}
          scrollHint={t('Scroll horizontally to see more columns')}
        >
          <Table.Header>
            <Table.Row>
              <Table.Head>{t('User')}</Table.Head>
              <Table.Head>{t('Role')}</Table.Head>
              <Table.Head>{t('Class / Affiliation')}</Table.Head>
              <Table.Head align="right">{t('Actions')}</Table.Head>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {visibleUsers.map((user) => (
              <Table.Row key={user.id}>
                <Table.Cell>
                  <p className="font-semibold text-slate-900">{user.name}</p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </Table.Cell>
                <Table.Cell>
                  <Badge variant={isRepresentative(user) ? 'primary' : 'outline'}>
                    {t(getUserRoleLabel(user))}
                  </Badge>
                </Table.Cell>
                <Table.Cell>{t(getAffiliation(user, classesById))}</Table.Cell>
                <Table.Cell align="right">
                  <div className="flex flex-wrap justify-end gap-2">
                    <Button size="sm" variant="danger" onClick={() => setDeleteTarget(user)}>{t('Delete')}</Button>
                  </div>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleDeleteUser}
        title={t('Delete this user account?')}
        message={deleteTarget
          ? t('Delete {name}? Accounts referenced by platform records cannot be deleted.', { name: deleteTarget.name })
          : ''}
        confirmText={t('Delete user')}
        isLoading={deleting}
      />
    </div>
  )
}

export default StudentsPage

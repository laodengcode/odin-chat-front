export default function Sidebar({ users, currentUser, selectedUser, onSelectUser, onLogout, onOpenProfile }) {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Chat App</h2>
        <div className="user-actions">
          <button className="btn-icon" onClick={onOpenProfile} title="Profile">👤</button>
          <button className="btn-icon" onClick={onLogout} title="Logout">🚪</button>
        </div>
      </div>
      <div className="current-user">
        <div className="avatar">{currentUser.username[0].toUpperCase()}</div>
        <span>{currentUser.username}</span>
      </div>
      <div className="users-list">
        <h3>Users</h3>
        {users.filter(u => u.id !== currentUser.id).map(user => (
          <div
            key={user.id}
            className={`user-item ${selectedUser?.id === user.id ? 'active' : ''}`}
            onClick={() => onSelectUser(user)}
          >
            <div className="avatar">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.username} />
              ) : (
                user.username[0].toUpperCase()
              )}
            </div>
            <span>{user.username}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
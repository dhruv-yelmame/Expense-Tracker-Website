function Admin({ user }) {
  const toast = useToast();
  const [rev, setRev] = useState(0);
  const [deletingUser, setDeletingUser] = useState(null);

  if (user.role !== ROLES.ADMIN) {
    return (
      <Alert variant="danger" className="et-card p-4">
        <Alert.Heading>Access Denied (403)</Alert.Heading>
        <p className="mb-3">
          This page is restricted to <strong>Admin</strong> accounts. Your
          current role is <code>{user.role}</code>.
        </p>
        <Button href="#/" variant="outline-danger">
          Back to Dashboard
        </Button>
      </Alert>
    );
  }

  const users = useMemo(() => listUsersSafe(), [rev]);
  const allExpenses = useMemo(() => db.list(KEYS.expenses), [rev]);
  const allIncome = useMemo(() => db.list(KEYS.income), [rev]);
  const allCategories = useMemo(() => db.list(KEYS.categories), [rev]);

  const usersById = useMemo(() => {
    const map = {};
    users.forEach((u) => {
      map[u.id] = u;
    });
    return map;
  }, [users]);

  const categoriesById = useMemo(() => {
    const map = {};
    allCategories.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, [allCategories]);

  const adminCount = users.filter((u) => u.role === ROLES.ADMIN).length;
  const standardCount = users.filter((u) => u.role === ROLES.USER).length;

  const handleToggleRole = (target) => {
    const nextRole =
      target.role === ROLES.ADMIN ? ROLES.USER : ROLES.ADMIN;
    try {
      updateUserRole(user.id, target.id, nextRole);
      setRev((n) => n + 1);
      toast.success(`Updated ${target.name} to ${nextRole}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingUser) return;
    try {
      deleteUserAccount(user.id, deletingUser.id);
      setRev((n) => n + 1);
      toast.success(`Deleted account ${deletingUser.email}`);
      setDeletingUser(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleExportAllCSV = () => {
    if (!allExpenses.length) {
      toast.error("No expenses in the system to export");
      return;
    }
    const rows = [...allExpenses]
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((e) => ({
        User: usersById[e.userId]?.name || "Unknown",
        Email: usersById[e.userId]?.email || "",
        Date: e.date,
        Category: categoriesById[e.categoryId]?.name || "Uncategorized",
        Method: e.method || "",
        Amount: Number(e.amount).toFixed(2),
        Note: e.note || "",
      }));
    exportCSV(rows, `all-users-expenses-${todayISO()}.csv`);
    toast.success("Exported all users' expenses CSV");
  };

  const recentSystemExpenses = useMemo(
    () =>
      [...allExpenses]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 10),
    [allExpenses]
  );

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
        <div>
          <h2 className="fw-bold mb-0">Admin Panel</h2>
          <p className="text-secondary small mb-0">
            Manage user roles, accounts, and system-wide activity
          </p>
        </div>
        <Button variant="outline-primary" onClick={handleExportAllCSV}>
          Export All Expenses CSV
        </Button>
      </div>

      <Row className="g-3 mb-4">
        <Col xs={12} sm={6} lg={3}>
          <SummaryCard
            title="Total Accounts"
            value={String(users.length)}
            subtitle={`${adminCount} Admin / ${standardCount} User`}
            variant="primary"
          />
        </Col>
        <Col xs={12} sm={6} lg={3}>
          <SummaryCard
            title="System Income"
            value={inr.format(sum(allIncome))}
            subtitle={`${allIncome.length} entries`}
            variant="success"
          />
        </Col>
        <Col xs={12} sm={6} lg={3}>
          <SummaryCard
            title="System Expenses"
            value={inr.format(sum(allExpenses))}
            subtitle={`${allExpenses.length} entries`}
            variant="danger"
          />
        </Col>
        <Col xs={12} sm={6} lg={3}>
          <SummaryCard
            title="Categories"
            value={String(allCategories.length)}
            subtitle="Across Users"
            variant="warning"
          />
        </Col>
      </Row>

      <Card className="et-card mb-4">
        <Card.Header className="fw-semibold">Registered Users</Card.Header>
        <Table responsive hover className="align-middle mb-0">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th className="text-end">Expenses</th>
              <th className="text-end">Total Spent</th>
              <th className="text-end">Total Income</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const userExpenses = allExpenses.filter((e) => e.userId === u.id);
              const userIncome = allIncome.filter((i) => i.userId === u.id);
              const isSelf = u.id === user.id;

              return (
                <tr key={u.id}>
                  <td className="fw-semibold">
                    {u.name}{" "}
                    {isSelf && (
                      <Badge bg="secondary" className="ms-1">
                        You
                      </Badge>
                    )}
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <Badge
                      bg={u.role === ROLES.ADMIN ? "warning" : "info"}
                      text={u.role === ROLES.ADMIN ? "dark" : "dark"}
                      className="text-uppercase"
                    >
                      {u.role}
                    </Badge>
                  </td>
                  <td className="text-end">{userExpenses.length}</td>
                  <td className="text-end fw-semibold">
                    {inr.format(sum(userExpenses))}
                  </td>
                  <td className="text-end fw-semibold text-success">
                    {inr.format(sum(userIncome))}
                  </td>
                  <td className="text-end text-nowrap">
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      className="me-2"
                      disabled={isSelf}
                      onClick={() => handleToggleRole(u)}
                    >
                      {u.role === ROLES.ADMIN ? "Make User" : "Make Admin"}
                    </Button>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      disabled={isSelf}
                      onClick={() => setDeletingUser(u)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card>

      <Card className="et-card">
        <Card.Header className="fw-semibold">
          Recent System Expenses (All Users)
        </Card.Header>
        {!recentSystemExpenses.length ? (
          <Card.Body className="text-center py-4 text-secondary">
            No expenses recorded across any user yet.
          </Card.Body>
        ) : (
          <Table responsive hover className="align-middle mb-0">
            <thead>
              <tr>
                <th>User</th>
                <th>Date</th>
                <th>Category</th>
                <th>Method</th>
                <th>Note</th>
                <th className="text-end">Amount</th>
              </tr>
            </thead>
            <tbody>
              {recentSystemExpenses.map((e) => {
                const owner = usersById[e.userId];
                const cat = categoriesById[e.categoryId] || {
                  name: "Uncategorized",
                  color: "#7f8c8d",
                };
                return (
                  <tr key={e.id}>
                    <td>
                      <div className="fw-semibold">{owner?.name || "Unknown"}</div>
                      <small className="text-secondary">{owner?.email || ""}</small>
                    </td>
                    <td className="text-nowrap">{e.date}</td>
                    <td>
                      <Badge
                        bg="secondary-subtle"
                        text="body"
                        className="border d-inline-flex align-items-center gap-2 fw-normal px-2 py-1"
                      >
                        <span
                          className="et-color-dot"
                          style={{ backgroundColor: cat.color }}
                        />
                        {cat.name}
                      </Badge>
                    </td>
                    <td>{e.method || "-"}</td>
                    <td>{e.note || <span className="text-secondary">—</span>}</td>
                    <td className="text-end fw-semibold text-nowrap">
                      {inr.format(Number(e.amount) || 0)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Card>

      <ConfirmModal
        show={!!deletingUser}
        title="Delete User Account"
        message={
          deletingUser
            ? `Permanently delete "${deletingUser.name}" (${deletingUser.email}) and all of their expenses, income, budgets, and categories?`
            : ""
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingUser(null)}
      />
    </div>
  );
}

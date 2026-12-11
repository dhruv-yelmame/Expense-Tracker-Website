function Profile({ user, theme, onToggleTheme, onAuthChange }) {
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [name, setName] = useState(user.name || "");
  const [nameErr, setNameErr] = useState("");

  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [pwErr, setPwErr] = useState({});

  const [showClearModal, setShowClearModal] = useState(false);

  useEffect(() => {
    setName(user.name || "");
  }, [user.name]);

  const handleNameSubmit = (e) => {
    e.preventDefault();
    if (!name || name.trim().length < 2) {
      setNameErr("Enter your name (min 2 characters)");
      return;
    }
    setNameErr("");
    try {
      updateProfile(user.id, name);
      onAuthChange();
      toast.success("Profile name updated");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!pwForm.currentPassword) {
      errs.currentPassword = "Enter current password";
    }
    if (!PASSWORD_RE.test(pwForm.newPassword)) {
      errs.newPassword = "Weak password (min 8 chars, 1 number, 1 uppercase)";
    }
    if (Object.keys(errs).length > 0) {
      setPwErr(errs);
      return;
    }
    setPwErr({});
    try {
      changePassword(user.id, pwForm.currentPassword, pwForm.newPassword);
      setPwForm({ currentPassword: "", newPassword: "" });
      onAuthChange();
      toast.success("Password changed");
    } catch (err) {
      setPwErr({ currentPassword: err.message });
      toast.error(err.message);
    }
  };

  const handleClearData = () => {
    try {
      clearUserData(user.id);
      setShowClearModal(false);
      toast.success("Your expenses, income, and budgets have been cleared");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRestoreFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        restoreJSON(reader.result);
      } catch (err) {
        toast.error(err.message || "Invalid JSON backup file");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div>
      <h2 className="fw-bold mb-3">Profile &amp; Settings</h2>

      <Alert variant="info" className="et-card mb-4">
        <strong>Browser Storage Notice:</strong> All data is stored locally in
        your browser&apos;s <code>localStorage</code> (~5 MB limit, no cloud
        sync). In Private / Incognito mode, data is erased when the window
        closes. Use <strong>Backup JSON</strong> regularly to keep a copy.
      </Alert>

      <Row className="g-4">
        <Col xs={12} lg={6}>
          <Card className="et-card h-100">
            <Card.Header className="fw-semibold">Account Details</Card.Header>
            <Card.Body>
              <Form onSubmit={handleNameSubmit} noValidate>
                <Form.Group className="mb-3" controlId="prof-email">
                  <Form.Label>Email</Form.Label>
                  <Form.Control type="email" value={user.email} disabled readOnly />
                </Form.Group>

                <Form.Group className="mb-3" controlId="prof-role">
                  <Form.Label>Role</Form.Label>
                  <div>
                    <Badge
                      bg={user.role === ROLES.ADMIN ? "warning" : "info"}
                      text="dark"
                      className="text-uppercase px-3 py-2"
                    >
                      {user.role}
                    </Badge>
                  </div>
                </Form.Group>

                <Form.Group className="mb-3" controlId="prof-name">
                  <Form.Label>Name</Form.Label>
                  <Form.Control
                    type="text"
                    value={name}
                    isInvalid={!!nameErr}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <Form.Control.Feedback type="invalid">
                    {nameErr}
                  </Form.Control.Feedback>
                </Form.Group>

                <Button type="submit" variant="primary">
                  Update Name
                </Button>
              </Form>

              <hr className="my-4" />

              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <div className="fw-semibold">Appearance</div>
                  <small className="text-secondary">
                    Current theme: {theme === "dark" ? "Dark" : "Light"}
                  </small>
                </div>
                <Button variant="outline-secondary" onClick={onToggleTheme}>
                  Switch to {theme === "dark" ? "Light" : "Dark"} Mode
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col xs={12} lg={6}>
          <Card className="et-card mb-4">
            <Card.Header className="fw-semibold">Change Password</Card.Header>
            <Card.Body>
              <Form onSubmit={handlePasswordSubmit} noValidate>
                <Form.Group className="mb-3" controlId="prof-curr-pw">
                  <Form.Label>Current Password</Form.Label>
                  <Form.Control
                    type="password"
                    value={pwForm.currentPassword}
                    isInvalid={!!pwErr.currentPassword}
                    onChange={(e) =>
                      setPwForm({ ...pwForm, currentPassword: e.target.value })
                    }
                  />
                  <Form.Control.Feedback type="invalid">
                    {pwErr.currentPassword}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3" controlId="prof-new-pw">
                  <Form.Label>New Password</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="Min 8 chars, 1 number, 1 uppercase"
                    value={pwForm.newPassword}
                    isInvalid={!!pwErr.newPassword}
                    onChange={(e) =>
                      setPwForm({ ...pwForm, newPassword: e.target.value })
                    }
                  />
                  <Form.Control.Feedback type="invalid">
                    {pwErr.newPassword}
                  </Form.Control.Feedback>
                </Form.Group>

                <Button type="submit" variant="outline-primary">
                  Change Password
                </Button>
              </Form>
            </Card.Body>
          </Card>

          <Card className="et-card border-danger-subtle">
            <Card.Header className="fw-semibold text-danger">
              Backup &amp; Danger Zone
            </Card.Header>
            <Card.Body className="d-flex flex-wrap gap-2">
              <Button
                variant="outline-success"
                onClick={() => {
                  backupJSON();
                  toast.success("JSON backup downloaded");
                }}
              >
                Backup JSON
              </Button>
              <Button
                variant="outline-secondary"
                onClick={() => fileInputRef.current?.click()}
              >
                Restore JSON
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="d-none"
                onChange={handleRestoreFile}
              />
              <Button
                variant="danger"
                className="ms-auto"
                onClick={() => setShowClearModal(true)}
              >
                Clear My Data
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <ConfirmModal
        show={showClearModal}
        title="Clear All Account Data"
        message="This will delete all your expenses, income, budgets, and custom categories (default categories will be restored). Your account login remains active."
        confirmLabel="Clear Data"
        onConfirm={handleClearData}
        onCancel={() => setShowClearModal(false)}
      />
    </div>
  );
}

function Profile({ user, onAuthChange }) {
  const [name, setName] = useState(user.name || "");
  const [nameErr, setNameErr] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setName(user.name || "");
  }, [user.name]);

  const handleNameSubmit = (e) => {
    e.preventDefault();
    if (!name || name.trim().length < 2) {
      setNameErr("Enter your name (min 2 characters)");
      setSaved(false);
      return;
    }
    setNameErr("");
    try {
      updateProfile(user.id, name);
      onAuthChange();
      setSaved(true);
    } catch (err) {
      setNameErr(err.message);
      setSaved(false);
    }
  };

  return (
    <div style={{ maxWidth: 640 }} className="mx-auto">
      <div className="mb-3">
        <h2 className="fw-bold mb-0">My Profile</h2>
        <p className="text-secondary small mb-0">
          View and update your personal account information
        </p>
      </div>

      <Card className="et-card">
        <Card.Header className="bg-transparent fw-semibold py-3">
          <i className="bi bi-person-badge me-2 text-primary" aria-hidden="true" />
          Account Details
        </Card.Header>
        <Card.Body className="p-4">
          {saved && (
            <Alert
              variant="success"
              dismissible
              onClose={() => setSaved(false)}
              className="py-2 small"
            >
              Profile updated successfully.
            </Alert>
          )}
          <Form onSubmit={handleNameSubmit} noValidate>
            <Form.Group className="mb-3" controlId="prof-email">
              <Form.Label className="fw-semibold small">Email Address</Form.Label>
              <InputGroup>
                <InputGroup.Text>
                  <i className="bi bi-envelope" aria-hidden="true" />
                </InputGroup.Text>
                <Form.Control type="email" value={user.email} disabled readOnly />
              </InputGroup>
            </Form.Group>

            <Form.Group className="mb-4" controlId="prof-name">
              <Form.Label className="fw-semibold small">Display Name</Form.Label>
              <InputGroup hasValidation>
                <InputGroup.Text>
                  <i className="bi bi-person" aria-hidden="true" />
                </InputGroup.Text>
                <Form.Control
                  type="text"
                  value={name}
                  isInvalid={!!nameErr}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameErr) setNameErr("");
                    if (saved) setSaved(false);
                  }}
                />
                <Form.Control.Feedback type="invalid">
                  {nameErr}
                </Form.Control.Feedback>
              </InputGroup>
            </Form.Group>

            <Button type="submit" variant="primary" className="px-4">
              <i className="bi bi-check2 me-1" aria-hidden="true" />
              Save Profile
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
}

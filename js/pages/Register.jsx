function Register({ onAuthChange }) {
  const toast = useToast();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: ROLES.USER,
  });
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateRegister(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    try {
      const user = register(form);
      toast.success(`Account created! Welcome, ${user.name}.`);
      onAuthChange();
      location.hash = "#/";
    } catch (err) {
      toast.error(err.message);
      setErrors({ email: err.message });
    }
  };

  return (
    <div className="et-auth-wrapper">
      <Card className="et-card et-auth-card">
        <Card.Body className="p-4">
          <div className="text-center mb-4">
            <h2 className="fw-bold mb-1">Create Account</h2>
            <p className="text-secondary small mb-0">
              Start tracking expenses, income, and budgets
            </p>
          </div>

          <Form onSubmit={handleSubmit} noValidate>
            <Form.Group className="mb-3" controlId="reg-name">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Your full name"
                value={form.name}
                isInvalid={!!errors.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                autoFocus
              />
              <Form.Control.Feedback type="invalid">
                {errors.name}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3" controlId="reg-email">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                placeholder="you@example.com"
                value={form.email}
                isInvalid={!!errors.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <Form.Control.Feedback type="invalid">
                {errors.email}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3" controlId="reg-password">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="Min 8 chars, 1 uppercase, 1 number"
                value={form.password}
                isInvalid={!!errors.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <Form.Control.Feedback type="invalid">
                {errors.password}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3" controlId="reg-role">
              <Form.Label>Account Role</Form.Label>
              <Form.Select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value={ROLES.USER}>User (Personal Expense Tracker)</option>
                <option value={ROLES.ADMIN}>Admin (Manage Users &amp; Reports)</option>
              </Form.Select>
            </Form.Group>

            <div className="d-grid mb-3">
              <Button variant="primary" type="submit">
                Register
              </Button>
            </div>
          </Form>

          <p className="text-center small text-secondary mb-2">
            Already have an account? <a href="#/login">Login</a>
          </p>
          <p className="text-center small text-secondary mb-0">
            Data stays in your browser's localStorage. Do not use a real password.
          </p>
        </Card.Body>
      </Card>
    </div>
  );
}

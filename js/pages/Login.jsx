function Login({ onAuthChange }) {
  const toast = useToast();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateLogin(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    try {
      const user = login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}!`);
      onAuthChange();
      location.hash = "#/";
    } catch (err) {
      toast.error(err.message);
      setErrors({ form: err.message });
    }
  };

  return (
    <div className="et-auth-wrapper">
      <Card className="et-card et-auth-card">
        <Card.Body className="p-4">
          <div className="text-center mb-4">
            <h2 className="fw-bold mb-1">Welcome Back</h2>
            <p className="text-secondary small mb-0">
              Sign in to manage your expenses
            </p>
          </div>

          {errors.form && <Alert variant="danger">{errors.form}</Alert>}

          <Form onSubmit={handleSubmit} noValidate>
            <Form.Group className="mb-3" controlId="login-email">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                placeholder="you@example.com"
                value={form.email}
                isInvalid={!!errors.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                autoFocus
              />
              <Form.Control.Feedback type="invalid">
                {errors.email}
              </Form.Control.Feedback>
            </Form.Group>

            <Form.Group className="mb-3" controlId="login-password">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="Enter password"
                value={form.password}
                isInvalid={!!errors.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <Form.Control.Feedback type="invalid">
                {errors.password}
              </Form.Control.Feedback>
            </Form.Group>

            <div className="d-grid mb-3">
              <Button variant="primary" type="submit">
                Login
              </Button>
            </div>
          </Form>

          <p className="text-center small text-secondary mb-2">
            Don't have an account? <a href="#/register">Create one</a>
          </p>
          <Alert variant="secondary" className="py-2 px-3 small mb-2 text-center">
            <div>
              <strong>Demo Admin:</strong> <code>admin@example.com</code> /{" "}
              <code>Password1</code>
            </div>
            <Button
              variant="link"
              size="sm"
              className="p-0 text-decoration-none"
              onClick={() =>
                setForm({ email: "admin@example.com", password: "Password1" })
              }
            >
              Fill Admin Credentials
            </Button>
          </Alert>
          <p className="text-center small text-secondary mb-0">
            Demo-only browser storage: do not use a real password.
          </p>
        </Card.Body>
      </Card>
    </div>
  );
}

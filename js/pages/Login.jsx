function Login({ onAuthChange }) {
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
      login(form.email, form.password);
      onAuthChange();
      location.hash = "#/";
    } catch (err) {
      setErrors({ form: err.message });
    }
  };

  return (
    <div className="et-auth-wrapper">
      <Card className="et-card et-auth-card">
        <Card.Body className="p-4">
          <div className="text-center mb-4">
            <h2 className="fw-bold mb-1">Login</h2>
            <p className="text-secondary small mb-0">
              Sign in to manage your expenses
            </p>
          </div>

          {errors.form && <Alert variant="danger">{errors.form}</Alert>}

          <Form onSubmit={handleSubmit} noValidate autoComplete="off">
            <Form.Group className="mb-3" controlId="login-email">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                placeholder="you@example.com"
                value={form.email}
                isInvalid={!!errors.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  if (errors.email || errors.form) {
                    setErrors({ ...errors, email: "", form: "" });
                  }
                }}
                autoComplete="off"
                autoFocus
              />
              <Form.Control.Feedback type="invalid">
                {errors.email}
              </Form.Control.Feedback>
            </Form.Group>

            <PasswordInput
              id="login-password"
              label="Password"
              value={form.password}
              error={errors.password}
              autoComplete="current-password"
              onChange={(e) => {
                setForm({ ...form, password: e.target.value });
                if (errors.password || errors.form) {
                  setErrors({ ...errors, password: "", form: "" });
                }
              }}
            />

            <div className="d-grid mb-3">
              <Button variant="primary" type="submit">
                Login
              </Button>
            </div>
          </Form>

          <p className="text-center small text-secondary mb-2">
            Don&apos;t have an account? <a href="#/register">Register</a>
          </p>
          <p className="text-center small mb-0">
            <a href="#/">&larr; Back to Home</a>
          </p>
        </Card.Body>
      </Card>
    </div>
  );
}

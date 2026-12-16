function Register({ onAuthChange }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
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
      register(form);
      onAuthChange();
      location.hash = "#/";
    } catch (err) {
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
              Start tracking your income, expenses, and budgets
            </p>
          </div>

          <Form onSubmit={handleSubmit} noValidate autoComplete="off">
            <Form.Group className="mb-3" controlId="reg-name">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Your full name"
                value={form.name}
                isInvalid={!!errors.name}
                onChange={(e) => {
                  setForm({ ...form, name: e.target.value });
                  if (errors.name) setErrors({ ...errors, name: "" });
                }}
                autoComplete="off"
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
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  if (errors.email) setErrors({ ...errors, email: "" });
                }}
                autoComplete="off"
              />
              <Form.Control.Feedback type="invalid">
                {errors.email}
              </Form.Control.Feedback>
            </Form.Group>

            <PasswordInput
              id="reg-password"
              label="Password"
              placeholder="Min 8 chars, 1 uppercase, 1 number"
              value={form.password}
              error={errors.password}
              onChange={(e) => {
                setForm({ ...form, password: e.target.value });
                if (errors.password) setErrors({ ...errors, password: "" });
              }}
            />

            <div className="d-grid mb-3">
              <Button variant="primary" type="submit">
                Register
              </Button>
            </div>
          </Form>

          <p className="text-center small text-secondary mb-2">
            Already have an account? <a href="#/login">Login</a>
          </p>
          <p className="text-center small mb-0">
            <a href="#/">&larr; Back to Home</a>
          </p>
        </Card.Body>
      </Card>
    </div>
  );
}

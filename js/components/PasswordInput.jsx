function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder = "Enter password",
  error = "",
  autoFocus = false,
  autoComplete = "new-password",
}) {
  const [visible, setVisible] = useState(false);

  return (
    <Form.Group className="mb-3" controlId={id}>
      {label && <Form.Label>{label}</Form.Label>}
      <InputGroup hasValidation>
        <Form.Control
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          value={value}
          isInvalid={!!error}
          onChange={onChange}
          autoFocus={autoFocus}
          autoComplete={autoComplete}
        />
        <Button
          variant="outline-secondary"
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          title={visible ? "Hide password" : "Show password"}
        >
          <i
            className={`bi ${visible ? "bi-eye-slash" : "bi-eye"}`}
            aria-hidden="true"
          />
        </Button>
        <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
      </InputGroup>
    </Form.Group>
  );
}

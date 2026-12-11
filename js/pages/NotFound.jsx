function NotFound() {
  return (
    <Card className="et-card text-center py-5">
      <Card.Body>
        <h1 className="display-5 fw-bold">404</h1>
        <p className="text-secondary mb-4">
          The page you are looking for does not exist.
        </p>
        <Button href="#/" variant="primary">
          Back to Dashboard
        </Button>
      </Card.Body>
    </Card>
  );
}

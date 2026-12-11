class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || "An unexpected error occurred.",
    };
  }

  componentDidCatch(error, info) {
    console.error("App ErrorBoundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Container className="py-5">
          <Alert variant="danger" className="et-card p-4">
            <Alert.Heading>Something went wrong</Alert.Heading>
            <p className="mb-3">{this.state.message}</p>
            <Button
              variant="outline-danger"
              onClick={() => window.location.reload()}
            >
              Reload App
            </Button>
          </Alert>
        </Container>
      );
    }
    return this.props.children;
  }
}

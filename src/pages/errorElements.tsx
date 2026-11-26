import { LOGIN_ROUTE } from '@/route-names';
import {
  ActionIcon,
  Alert,
  Button,
  Center,
  Code,
  Collapse,
  Container,
  Group,
  Image,
  Stack,
  Text,
  Title,
  Tooltip,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  IconArrowRight,
  IconBug,
  IconCheck,
  IconChevronDown,
  IconChevronUp,
  IconCopy,
  IconHome,
  IconRefresh,
} from '@tabler/icons-react';
import { useState } from 'react';
import { useNavigate, useRouteError, useSearchParams } from 'react-router-dom';

// ============================================================================
// TYPES
// ============================================================================

type HttpErrorType =
  | 'badRequest'
  | 'unauthorized'
  | 'forbidden'
  | 'notFound'
  | 'methodNotAllowed'
  | 'requestTimeOut'
  | 'gone'
  | 'unsupportedMediaType'
  | 'internalServerError'
  | 'notImplemented'
  | 'badGateway'
  | 'serviceUnavailable'
  | 'gatewayTimeout';

type CustomErrorType =
  | 'networkError'
  | 'invalidEmail'
  | 'sessionExpired'
  | 'permissionDenied'
  | 'rateLimited'
  | 'maintenance'
  | 'browserNotSupported'
  | 'default';

type ErrorType = HttpErrorType | CustomErrorType;

interface ErrorDetails {
  image?: string;
  title: string;
  message: string;
  route: string;
  button: string;
  code: number | null;
  category: 'client' | 'server' | 'network' | 'custom';
  severity: 'low' | 'medium' | 'high' | 'critical';
  showRefresh?: boolean;
  showHome?: boolean;
  showTechnicalDetails?: boolean;
  troubleshooting?: string[];
}

export class ErrorState {
  /**
   * Create an instance of ErrorState.
   *
   * If `errorState` is provided, use it to initialize the new instance.
   * Otherwise, create an instance with default values.
   *
   * @param {ErrorState | null} errorState optional, defaults to null
   *
   * The ErrorState class is used to store information about an error that has occurred
   * in the application. It can be used to log errors, display error messages, and
   * provide technical details about the error.
   *
   * Note that the ErrorState class is not a replacement for the built-in Error class.
   * It is meant to be used in addition to the built-in Error class to provide more
   * detailed information about the error.
   *
   * The ErrorState class is initialized with the following properties:
   *
   * - errorType: a string that describes the type of error that occurred
   * - message: a string that provides a human-readable description of the error
   * - stack: a string that provides the stack trace of the error
   * - statusCode: a number that provides the HTTP status code of the error, if applicable
   * - url: a string that provides the URL of the page that the error occurred on
   * - timestamp: a string that provides the timestamp of when the error occurred
   * - userAgent: a string that provides information about the browser and device that the error occurred on
   * - sessionId: a string that provides information about the user session that the error occurred in
   *
   */
  constructor(errorState?: ErrorState | null) {
    const {
      errorType,
      message,
      stack,
      statusCode,
      url,
      timestamp,
      userAgent,
      sessionId,
      isPageError = true,
    } = errorState || {
      errorType: 'default',
      message: '',
      stack: '',
      statusCode: 0,
      url: '',
      timestamp: '',
      userAgent: '',
      sessionId: '',
      isPageError: true,
    };
    this.errorType = errorType;
    this.message = message;
    this.stack = stack;
    this.statusCode = statusCode;
    this.url = url;
    this.timestamp = timestamp;
    this.userAgent = userAgent;
    this.sessionId = sessionId;
    this.isPageError = isPageError;
  }
  errorType?: ErrorType;
  message?: string;
  stack?: string;
  statusCode?: number;
  url?: string;
  timestamp?: string;
  userAgent?: string;
  sessionId?: string;
  isPageError?: boolean;
}

// ============================================================================
// ERROR DATA CONFIGURATION
// ============================================================================

const errorData: Record<ErrorType, ErrorDetails> = {
  // HTTP Client Errors (4xx)
  badRequest: {
    image: '/src/assets/error.webp',
    code: 400,
    title: 'Bad Request',
    message:
      'The request could not be understood by the server due to invalid syntax.',
    button: 'Go Back to Login',
    route: LOGIN_ROUTE,
    category: 'client',
    severity: 'medium',
    showRefresh: true,
    troubleshooting: [
      'Check if all required fields are filled correctly',
      'Ensure data format matches expected requirements',
      'Clear browser cache and try again',
    ],
  },
  unauthorized: {
    image: '/src/assets/error.webp',
    code: 401,
    title: 'Authentication Required',
    message: 'You need to log in to access this resource.',
    button: 'Go to Login',
    route: LOGIN_ROUTE,
    category: 'client',
    severity: 'high',
    showHome: true,
    troubleshooting: [
      'Log in with valid credentials',
      'Check if your session has expired',
      'Contact support if login issues persist',
    ],
  },
  forbidden: {
    image: '/src/assets/error.webp',
    code: 403,
    title: 'Access Forbidden',
    message: "You don't have permission to access this resource.",
    button: 'Go Back to Dashboard',
    route: '/auth/dashboard',
    category: 'client',
    severity: 'high',
    showHome: true,
    troubleshooting: [
      'Contact your administrator for access permissions',
      'Ensure you have the correct role assigned',
      'Try accessing from a different account',
    ],
  },
  notFound: {
    image: '/src/assets/error.webp',
    code: 404,
    title: 'Page Not Found',
    message: "The page you're looking for doesn't exist or has been moved.",
    button: 'Go to Home',
    route: '/',
    category: 'client',
    severity: 'low',
    showHome: true,
    showRefresh: true,
    troubleshooting: [
      'Check the URL for typos',
      'Use the navigation menu to find the page',
      'The page might have been moved or deleted',
    ],
  },
  methodNotAllowed: {
    image: '/src/assets/error.webp',
    code: 405,
    title: 'Method Not Allowed',
    message: 'The requested method is not supported for this resource.',
    button: 'Go Back',
    route: '/-1',
    category: 'client',
    severity: 'medium',
    showRefresh: true,
    showTechnicalDetails: true,
  },
  requestTimeOut: {
    image: '/src/assets/error.webp',
    code: 408,
    title: 'Request Timeout',
    message: 'The server timed out waiting for the request.',
    button: 'Try Again',
    route: '/-1',
    category: 'network',
    severity: 'medium',
    showRefresh: true,
    troubleshooting: [
      'Check your internet connection',
      'Try refreshing the page',
      'The server might be experiencing high load',
    ],
  },
  gone: {
    image: '/src/assets/error.webp',
    code: 410,
    title: 'Resource Gone',
    message: "The requested resource is no longer available and won't be back.",
    button: 'Go to Home',
    route: '/',
    category: 'client',
    severity: 'medium',
    showHome: true,
  },
  unsupportedMediaType: {
    image: '/src/assets/error.webp',
    code: 415,
    title: 'Unsupported Media Type',
    message:
      "The server doesn't support the media format of the requested data.",
    button: 'Go Back',
    route: '/-1',
    category: 'client',
    severity: 'medium',
    showRefresh: true,
    showTechnicalDetails: true,
  },

  // HTTP Server Errors (5xx)
  internalServerError: {
    image: '/src/assets/error.webp',
    code: 500,
    title: 'Internal Server Error',
    message: "Something went wrong on our end. We're working to fix it.",
    button: 'Try Again',
    route: '/-1',
    category: 'server',
    severity: 'critical',
    showRefresh: true,
    showHome: true,
    showTechnicalDetails: true,
    troubleshooting: [
      'Try refreshing the page in a few minutes',
      'Clear your browser cache',
      'Contact support if the problem persists',
    ],
  },
  notImplemented: {
    image: '/src/assets/error.webp',
    code: 501,
    title: 'Feature Not Implemented',
    message: 'This feature is not yet implemented on the server.',
    button: 'Go Back',
    route: '/-1',
    category: 'server',
    severity: 'medium',
    showHome: true,
    showTechnicalDetails: true,
  },
  badGateway: {
    image: '/src/assets/error.webp',
    code: 502,
    title: 'Bad Gateway',
    message: 'The server received an invalid response from an upstream server.',
    button: 'Try Again',
    route: '/-1',
    category: 'server',
    severity: 'high',
    showRefresh: true,
    showHome: true,
    troubleshooting: [
      'This is usually a temporary issue',
      'Try again in a few minutes',
      'Contact support if the issue persists',
    ],
  },
  serviceUnavailable: {
    image: '/src/assets/error.webp',
    code: 503,
    title: 'Service Unavailable',
    message: 'The server is temporarily unable to handle the request.',
    button: 'Try Again',
    route: '/-1',
    category: 'server',
    severity: 'high',
    showRefresh: true,
    showHome: true,
    troubleshooting: [
      'The server might be under maintenance',
      'Try again in a few minutes',
      'Check our status page for updates',
    ],
  },
  gatewayTimeout: {
    image: '/src/assets/error.webp',
    code: 504,
    title: 'Gateway Timeout',
    message:
      "The server didn't receive a timely response from an upstream server.",
    button: 'Try Again',
    route: '/-1',
    category: 'server',
    severity: 'high',
    showRefresh: true,
    troubleshooting: [
      'This is usually a temporary network issue',
      'Try refreshing the page',
      'Check your internet connection',
    ],
  },

  // Custom Application Errors
  networkError: {
    image: '/src/assets/error.webp',
    code: null,
    title: 'Network Connection Error',
    message:
      'Unable to connect to the server. Please check your internet connection.',
    button: 'Try Again',
    route: '/-1',
    category: 'network',
    severity: 'high',
    showRefresh: true,
    troubleshooting: [
      'Check your internet connection',
      'Disable VPN if active',
      'Try switching to a different network',
      'Contact your ISP if the problem persists',
    ],
  },
  invalidEmail: {
    image: '/src/assets/error.webp',
    code: null,
    title: 'Invalid Email Address',
    message: 'Please enter a valid email address to proceed.',
    button: 'Go Back',
    route: '/-1',
    category: 'custom',
    severity: 'low',
    troubleshooting: [
      'Check for typos in the email address',
      'Ensure the email format is correct (user@example.com)',
      'Try using a different email address',
    ],
  },
  sessionExpired: {
    image: '/src/assets/error.webp',
    code: null,
    title: 'Session Expired',
    message: 'Your session has expired. Please log in again to continue.',
    button: 'Go to Login',
    route: LOGIN_ROUTE,
    category: 'custom',
    severity: 'medium',
    troubleshooting: [
      'Log in again with your credentials',
      'Enable "Remember me" for longer sessions',
      'Clear browser cookies if login issues persist',
    ],
  },
  permissionDenied: {
    image: '/src/assets/error.webp',
    code: null,
    title: 'Permission Denied',
    message: "You don't have the necessary permissions to perform this action.",
    button: 'Go to Dashboard',
    route: '/auth/dashboard',
    category: 'custom',
    severity: 'medium',
    showHome: true,
    troubleshooting: [
      'Contact your administrator for access',
      "Ensure you're logged in with the correct account",
      'Check if your role has the required permissions',
    ],
  },
  rateLimited: {
    image: '/src/assets/error.webp',
    code: 429,
    title: 'Too Many Requests',
    message:
      "You've made too many requests. Please wait a moment before trying again.",
    button: 'Try Again',
    route: '/-1',
    category: 'client',
    severity: 'medium',
    showRefresh: true,
    troubleshooting: [
      'Wait a few minutes before trying again',
      'Reduce the frequency of your requests',
      'Contact support if you need higher limits',
    ],
  },
  maintenance: {
    image: '/src/assets/error.webp',
    code: null,
    title: 'Under Maintenance',
    message:
      'The system is currently under maintenance. Please check back later.',
    button: 'Go to Home',
    route: '/',
    category: 'custom',
    severity: 'high',
    showHome: true,
    troubleshooting: [
      'Maintenance is usually scheduled and temporary',
      'Check our status page for updates',
      'Try again in a few hours',
    ],
  },
  browserNotSupported: {
    image: '/src/assets/error.webp',
    code: null,
    title: 'Browser Not Supported',
    message:
      'Your browser version is not supported. Please update to continue.',
    button: 'Go to Home',
    route: '/',
    category: 'custom',
    severity: 'medium',
    troubleshooting: [
      'Update your browser to the latest version',
      'Try using a different supported browser',
      'Clear browser cache and cookies',
    ],
  },
  default: {
    image: '/src/assets/error.webp',
    code: null,
    title: 'Something Went Wrong',
    message: 'An unexpected error occurred. Please try again.',
    button: 'Try Again',
    route: '/-1',
    category: 'custom',
    severity: 'medium',
    showRefresh: true,
    showHome: true,
    showTechnicalDetails: true,
    troubleshooting: [
      'Try refreshing the page',
      'Clear your browser cache',
      'Contact support if the problem persists',
    ],
  },
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Maps HTTP status codes to ErrorType
 */
const statusCodeToErrorTypeMap: Record<number, ErrorType> = {
  400: 'badRequest',
  401: 'unauthorized',
  403: 'forbidden',
  404: 'notFound',
  405: 'methodNotAllowed',
  408: 'requestTimeOut',
  410: 'gone',
  415: 'unsupportedMediaType',
  429: 'rateLimited',
  500: 'internalServerError',
  501: 'notImplemented',
  502: 'badGateway',
  503: 'serviceUnavailable',
  504: 'gatewayTimeout',
};

/**
 * Determines the ErrorType from either errorType or statusCode
 * Priority: errorType > statusCode > default
 */
const determineErrorType = (errorState: ErrorState): ErrorType => {
  // First, try to use explicit errorType
  if (errorState?.errorType && errorData[errorState.errorType]) {
    return errorState.errorType;
  }

  // Second, try to map from statusCode
  if (
    errorState?.statusCode &&
    statusCodeToErrorTypeMap[errorState.statusCode]
  ) {
    return statusCodeToErrorTypeMap[errorState.statusCode];
  }

  // Third, check if it's a React Router error with status
  if (errorState && 'status' in errorState) {
    const status = (errorState as { status?: unknown }).status;
    if (typeof status === 'number' && statusCodeToErrorTypeMap[status]) {
      return statusCodeToErrorTypeMap[status];
    }
  }

  // Fourth, check for common error patterns in the message
  if (errorState?.message) {
    const message = errorState.message.toLowerCase();
    if (message.includes('network') || message.includes('connection')) {
      return 'networkError';
    }
    if (
      message.includes('unauthorized') ||
      message.includes('authentication')
    ) {
      return 'unauthorized';
    }
    if (message.includes('forbidden') || message.includes('permission')) {
      return 'forbidden';
    }
    if (message.includes('not found')) {
      return 'notFound';
    }
    if (message.includes('timeout')) {
      return 'requestTimeOut';
    }
    if (message.includes('rate limit') || message.includes('too many')) {
      return 'rateLimited';
    }
    if (message.includes('maintenance')) {
      return 'maintenance';
    }
  }

  // Default fallback
  return 'default';
};

/**
 * Enhanced function to get error details with fallback logic
 */
const getErrorDetails = (
  errorState: ErrorState,
): { errorType: ErrorType; details: ErrorDetails } => {
  const errorType = determineErrorType(errorState);
  const details = errorData[errorType] || errorData['default'];

  return { errorType, details };
};

const getSeverityColor = (severity: ErrorDetails['severity']) => {
  const colors = {
    low: 'blue',
    medium: 'yellow',
    high: 'orange',
    critical: 'red',
  };
  return colors[severity];
};

const getCategoryIcon = (category: ErrorDetails['category']) => {
  const icons = {
    client: '👤',
    server: '🖥️',
    network: '🌐',
    custom: '⚙️',
  };
  return icons[category];
};

const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    notifications.show({
      title: 'Copied!',
      message: 'Error details copied to clipboard',
      color: 'green',
      icon: <IconCheck size={16} />,
    });
  } catch (err) {
    if (import.meta.env.DEV) {
      console.error(err);
    }
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    notifications.show({
      title: 'Copied!',
      message: 'Error details copied to clipboard',
      color: 'green',
    });
  }
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function ErrorElements() {
  const navigate = useNavigate();
  const routeError = useRouteError();
  const [showDetails, setShowDetails] = useState(false);
  const [copied, setCopied] = useState(false);
  const [searchParams] = useSearchParams();
  const statusParam = searchParams.get('status');
  const statusParamCode = statusParam ? parseInt(statusParam, 10) : undefined;

  // Router errors carry status/statusText; thrown ErrorStates carry the rest
  const err = (routeError ?? {}) as Partial<ErrorState> & {
    status?: number;
    statusText?: string;
  };
  // Create a normalized ErrorState from various error sources
  const errorState: ErrorState = new ErrorState({
    errorType: err.errorType,
    message: err.message || err.statusText,
    statusCode: statusParamCode || err.statusCode || err.status,
    stack: err.stack,
    url: err.url,
    timestamp: err.timestamp,
    userAgent: err.userAgent,
    sessionId: err.sessionId,
    isPageError: err.isPageError ?? true,
  });

  // Get the appropriate error type and details
  const { errorType, details: errorDetails } = getErrorDetails(errorState);

  const {
    image,
    title,
    message,
    button,
    code,
    category,
    severity,
    showRefresh = false,
    showHome = false,
    showTechnicalDetails = false,
    troubleshooting = [],
  } = errorDetails;

  // Create technical details object
  const technicalDetails = {
    errorType,
    statusCode: code || errorState.statusCode,
    message: errorState.message || message,
    url: errorState.url || window.location.href,
    timestamp: errorState.timestamp || new Date().toISOString(),
    userAgent: errorState.userAgent || navigator.userAgent,
    sessionId: errorState.sessionId || 'N/A',
    stack: errorState.stack,
  };

  const handleNavigation = () => {
    const route = errorDetails.route;
    if (route === '/-1') {
      navigate(-1);
    } else {
      navigate(route);
    }
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  const handleCopyDetails = () => {
    const detailsText = `
Error Report
============
Type: ${errorType}
Title: ${title}
Message: ${message}
Status Code: ${code || 'N/A'}
Category: ${category}
Severity: ${severity}
URL: ${technicalDetails.url}
Timestamp: ${technicalDetails.timestamp}
User Agent: ${technicalDetails.userAgent}
Session ID: ${technicalDetails.sessionId}
${technicalDetails.stack ? `Stack Trace:\n${technicalDetails.stack}` : ''}
    `.trim();

    copyToClipboard(detailsText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Center h={errorState.isPageError ? '100vh' : '100%'} p="md">
      <Container size="sm">
        <Stack align="center" gap="lg">
          {/* Error Image */}
          <Image
            radius="lg"
            h={180}
            w={180}
            fit="contain"
            src={image}
            alt="Error illustration"
            fallbackSrc="/src/assets/error.webp"
          />

          {/* Error Code Badge */}
          {(code || errorState.statusCode) && (
            <Alert
              variant="light"
              color={getSeverityColor(severity)}
              radius="xl"
              style={{ border: 'none', padding: '8px 16px' }}
            >
              <Group gap="xs" justify="center">
                <Text size="sm" fw={600}>
                  {getCategoryIcon(category)} Error{' '}
                  {code || errorState.statusCode}
                </Text>
              </Group>
            </Alert>
          )}

          {/* Title and Message */}
          <Stack align="center" gap="xs">
            <Title order={2} ta="center" c={getSeverityColor(severity)}>
              {title}
            </Title>
            <Text c="dimmed" size="lg" ta="center" maw={500}>
              {errorState.message || message}
            </Text>
          </Stack>

          {/* Troubleshooting Tips */}
          {troubleshooting.length > 0 && (
            <Alert
              variant="light"
              color="blue"
              title="💡 Quick Fixes"
              radius="md"
              style={{ width: '100%', maxWidth: 500 }}
            >
              <Stack gap="xs">
                {troubleshooting.slice(0, 3).map((tip, index) => (
                  <Text key={index} size="sm">
                    • {tip}
                  </Text>
                ))}
              </Stack>
            </Alert>
          )}

          {/* Action Buttons */}
          <Group justify="center" gap="md">
            <Button
              size="md"
              rightSection={<IconArrowRight size={16} />}
              onClick={handleNavigation}
              variant="filled"
            >
              {button}
            </Button>

            {showRefresh && (
              <Button
                size="md"
                variant="outline"
                leftSection={<IconRefresh size={16} />}
                onClick={handleRefresh}
              >
                Refresh
              </Button>
            )}

            {showHome && (
              <Button
                size="md"
                variant="subtle"
                leftSection={<IconHome size={16} />}
                onClick={() => navigate('/')}
              >
                Home
              </Button>
            )}
          </Group>

          {/* Technical Details Section */}
          {showTechnicalDetails && (
            <Stack w="100%" maw={600} gap="xs">
              <Group justify="center" gap="xs">
                <ActionIcon
                  variant="subtle"
                  onClick={() => setShowDetails(!showDetails)}
                  size="sm"
                >
                  {showDetails ? (
                    <IconChevronUp size={16} />
                  ) : (
                    <IconChevronDown size={16} />
                  )}
                </ActionIcon>
                <Text
                  size="sm"
                  c="dimmed"
                  style={{ cursor: 'pointer' }}
                  onClick={() => setShowDetails(!showDetails)}
                >
                  {showDetails ? 'Hide' : 'Show'} Technical Details
                </Text>
              </Group>

              <Collapse in={showDetails}>
                <Alert
                  variant="light"
                  color="gray"
                  radius="md"
                  title={
                    <Group justify="apart">
                      <Group gap="xs">
                        <IconBug size={16} />
                        <Text size="sm" fw={600}>
                          Technical Information
                        </Text>
                      </Group>
                      <Tooltip label={copied ? 'Copied!' : 'Copy details'}>
                        <ActionIcon
                          variant="subtle"
                          size="sm"
                          onClick={handleCopyDetails}
                          color={copied ? 'green' : 'gray'}
                        >
                          {copied ? (
                            <IconCheck size={16} />
                          ) : (
                            <IconCopy size={16} />
                          )}
                        </ActionIcon>
                      </Tooltip>
                    </Group>
                  }
                >
                  <Stack gap="xs">
                    <Group>
                      <Code fz="xs">Error Type:</Code>
                      <Text size="xs">{errorType}</Text>
                    </Group>
                    <Group>
                      <Code fz="xs">Category:</Code>
                      <Text size="xs">{category}</Text>
                    </Group>
                    <Group>
                      <Code fz="xs">Severity:</Code>
                      <Text size="xs" c={getSeverityColor(severity)}>
                        {severity}
                      </Text>
                    </Group>
                    <Group>
                      <Code fz="xs">Timestamp:</Code>
                      <Text size="xs">{technicalDetails.timestamp}</Text>
                    </Group>
                    {technicalDetails.sessionId !== 'N/A' && (
                      <Group>
                        <Code fz="xs">Session:</Code>
                        <Text size="xs">{technicalDetails.sessionId}</Text>
                      </Group>
                    )}
                  </Stack>
                </Alert>
              </Collapse>
            </Stack>
          )}

          {/* Help Text */}
          <Text size="xs" c="dimmed" ta="center">
            Need help? Contact our support team with the error details above.
          </Text>
        </Stack>
      </Container>
    </Center>
  );
}

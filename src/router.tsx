import CustomLoader from '@components/Loader';
import ProvidersWithRouter from '@contexts/ProvidersWithRouter';
import PaymentSettings from '@pages/auth/settings/platformConfig/components/protocolSettings/paymentSettings';
import USDPaymentSettings from '@pages/auth/settings/platformConfig/components/protocolSettings/usdPaymentSettings';
import ContactUs from '@pages/contact';
import ResearchRegistryPage from '@pages/researchRegistry';
import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import AuthLayout from './layouts/auth/auth.layout';
import AuthWrapper from './layouts/auth/auth.wrapper';
import GuestLayout from './layouts/guest/guest.layout';
import PreAuthLayout from './layouts/preauth/preauth.layout';
import PreAuthWrapper from './layouts/preauth/preauth.wrapper';
import {
  RESEARCH_REGISTRY_DETAIL_ROUTE,
  RESEARCH_REGISTRY_ROUTE,
  ROUTEMAP,
} from './route-names';

// ============================================================================
// LAZY IMPORTS - GUEST PAGES
// ============================================================================
const Home = lazy(() => import('@pages/home'));
const ExploreRegistries = lazy(() => import('@pages/exploreRegistries'));
const Institutes = lazy(() => import('@pages/exploreRegistries/institutes'));
const InstituteDetail = lazy(
  () => import('@pages/exploreRegistries/institutes/instituteDetailPage'),
);
const IrcRegistry = lazy(() => import('@pages/exploreRegistries/ircRegistry'));
const MembersRegistry = lazy(
  () => import('@pages/exploreRegistries/membersRegistry'),
);
const ResearchersRegistry = lazy(
  () => import('@pages/exploreRegistries/ResearcherRegistry'),
);
const Announcement = lazy(() => import('@pages/announcements'));
const Detail = lazy(() => import('@pages/announcements/component/Detail'));
const CmsContentPage = lazy(
  () => import('@pages/cmsContentPage/cmsContentPage'),
);
const ResearchRegistryDetailPage = lazy(
  () => import('@pages/researchRegistry/researchRegistryDetailPage'),
);

// ============================================================================
// LAZY IMPORTS - AUTH PAGES
// ============================================================================
const Login = lazy(() => import('@pages/login'));
const Register = lazy(() => import('@pages/register'));
const ForgotPassword = lazy(() => import('@pages/forgotPassword'));
const CheckEmail = lazy(() => import('@pages/checkEmail'));
const VerifyUser = lazy(() => import('@pages/verifyUser'));
const VerifyPasswordReset = lazy(() => import('@pages/verifyPasswordReset'));
const LoginOtpVerification = lazy(
  () => import('@pages/register/loginOtpVerification'),
);
const VerifyAccount = lazy(() => import('@pages/register/verifyAccount'));
const VerificationLinkExpired = lazy(
  () => import('@pages/register/verificationLinkExpired'),
);
const EmailVerified = lazy(() => import('@pages/register/emailVerified'));
const PasswordSuccess = lazy(() => import('@pages/register/passwordSuccess'));
const PasswordReset = lazy(() => import('@pages/register/passwordReset'));

// ============================================================================
// LAZY IMPORTS - USER MANAGEMENT
// ============================================================================
const CompleteProfile = lazy(() => import('@pages/auth/users/completeProfile'));
const EditProfile = lazy(
  () => import('@pages/auth/users/completeProfile/editProfile'),
);
const Users = lazy(() => import('@pages/auth/users'));
const UserProfile = lazy(() => import('@pages/auth/users/profile'));
const AccountManagement = lazy(() => import('@pages/auth/accountManagement'));

// ============================================================================
// LAZY IMPORTS - IRC MANAGEMENT
// ============================================================================
const IrcProfile = lazy(() => import('@pages/auth/ircRegister'));
const IrcGetStarted = lazy(
  () => import('@pages/auth/ircRegister/ircGetStarted'),
);
const IrcRegisterReview = lazy(() => import('@pages/auth/ircReview'));
const AllIRCs = lazy(() => import('@pages/auth/ircs'));

// IRC Review Sub-components
const IrcTabSkeleton = lazy(
  () => import('@pages/auth/ircReview/IrcTabSkeleton'),
);
const IrcSummary = lazy(() => import('@pages/auth/ircReview/ircSummary'));
const IrcDetails = lazy(() => import('@pages/auth/ircReview/ircDetails'));
const ResearchProfile = lazy(
  () => import('@pages/auth/ircReview/researchProfile'),
);
const IrcMembership = lazy(() => import('@pages/auth/ircReview/ircMembership'));
const IrcSupportingDocuments = lazy(
  () => import('@pages/auth/ircReview/supportingDocuments'),
);
const PhysicalVisit = lazy(() => import('@pages/auth/ircReview/physicalVisit'));

// ============================================================================
// LAZY IMPORTS - PROTOCOLS & MEETINGS
// ============================================================================
const Dashboard = lazy(() => import('@pages/auth/dashboard'));
const Protocols = lazy(() => import('@pages/auth/protocols'));
const CreateProtocol = lazy(
  () => import('@pages/auth/protocols/createProtocol'),
);
const ProtocolReview = lazy(() => import('@pages/auth/protocolReview'));
const AssignedProtocols = lazy(() => import('@pages/auth/assignedProtocols'));
const ProtocolFees = lazy(() => import('@pages/auth/protocolFees'));
const ProtocolFeeDetail = lazy(
  () => import('@pages/auth/protocolFees/detailPage'),
);
const Reviewers = lazy(() => import('@pages/auth/reviewers'));
const ReviewerDetail = lazy(() => import('@pages/auth/reviewers/detailPage'));
const ReviewerProtocols = lazy(
  () => import('@pages/auth/reviewers/protocolsPage'),
);
const ReviewerPayments = lazy(() => import('@pages/auth/reviewerPayments'));
const MyReviewPayments = lazy(() => import('@pages/auth/myReviewPayments'));
const Notifications = lazy(() => import('@pages/auth/notifications'));
const Meeting = lazy(() => import('@pages/auth/meetings'));
const EnhancedMeetingsForm = lazy(
  () => import('@pages/auth/meetings/meetingForm'),
);
const MeetingDetails = lazy(
  () => import('@pages/auth/meetings/meetingDetails'),
);
const MeetingAgendaPage = lazy(
  () => import('@pages/auth/meetings/meetingAgenda'),
);
const MonitoringVisit = lazy(() => import('@pages/auth/monitoringVisit'));
const EnhancedMonitoringForm = lazy(
  () => import('@pages/auth/monitoringVisit/monitoringForm'),
);
const MonitoringVisitDetails = lazy(
  () => import('@pages/auth/monitoringVisit/monitoringVisitDetails'),
);
const Trainings = lazy(() => import('@pages/auth/trainings'));
const ProtocolReviewPostApproval = lazy(
  () => import('@pages/auth/protocolReview/reviewPages/postApproval/pages'),
);
const ProtocolReviewPostApprovalForm = lazy(
  () =>
    import('@pages/auth/protocolReview/reviewPages/postApproval/pages/protocolPostApprovalForm'),
);
// ============================================================================
// LAZY IMPORTS - ANNOUNCEMENTS
// ============================================================================
const Announcements = lazy(() => import('@pages/auth/announcement'));
const FAQs = lazy(() => import('@pages/faq'));
const About = lazy(() => import('@pages/about'));
const DetailPage = lazy(() => import('@pages/auth/announcement/detailPage'));
const AnnouncementForm = lazy(
  () => import('@pages/auth/announcement/addAnnouncementForm'),
);
const AnouncementEditForm = lazy(() =>
  import('@pages/auth/announcement/addAnnouncementForm').then((module) => ({
    default: module.AnouncementEditForm,
  })),
);
// ============================================================================
// LAZY IMPORTS - SETTINGS
// ============================================================================
const Settings = lazy(() => import('@pages/auth/settings/platformConfig'));

// Settings - Basic Data
const Degree = lazy(() => import('@pages/auth/settings/degree'));
const Department = lazy(() => import('@pages/auth/settings/department'));
const WorkingStatus = lazy(() => import('@pages/auth/settings/working-status'));
const Designations = lazy(() => import('@pages/auth/settings/designation'));
const TechnicalExpertises = lazy(
  () => import('@pages/auth/settings/technical-expertises'),
);
const Institutions = lazy(() => import('@pages/auth/settings/institutions'));
const InstitutionType = lazy(
  () => import('@pages/auth/settings/institutionType'),
);
const TrainingCertificate = lazy(() => import('@pages/auth/settings/tranings'));
const AccrediatingAgencies = lazy(
  () => import('@pages/auth/settings/acccrediatingAgencies'),
);

// Settings - Platform Configuration
const GeneralSettingForm = lazy(
  () => import('@pages/auth/settings/platformConfig/components/GeneralSetting'),
);
const IrcApprovalForm = lazy(
  () => import('@pages/auth/settings/platformConfig/components/IrcApproval'),
);
const NotificationEmailForm = lazy(
  () =>
    import('@pages/auth/settings/platformConfig/components/NotificationEmail'),
);
const Fields = lazy(
  () => import('@pages/auth/settings/platformConfig/components/Fields'),
);
const ProtocolFields = lazy(
  () => import('@pages/auth/settings/platformConfig/components/protocolFields'),
);
const ProtocolSettingFields = lazy(
  () =>
    import('@pages/auth/settings/platformConfig/components/protocolSettingFields'),
);
const SponsorSettingFields = lazy(
  () =>
    import('@pages/auth/settings/platformConfig/components/protocolSettingFields/sponsorRegistry'),
);
const EnhancedProtocolSettingForm = lazy(
  () =>
    import('@pages/auth/settings/platformConfig/components/protocolSettings/index'),
);

// Settings - Dynamic Notifications
const DynamicNotification = lazy(
  () =>
    import('@pages/auth/settings/platformConfig/components/dynamic-notification'),
);
const NotificationUpdateForm = lazy(
  () =>
    import('@pages/auth/settings/platformConfig/components/dynamic-notification/components/NotificationUpdateForm'),
);

// Settings - User Management & Audit
const UserManagement = lazy(
  () => import('@pages/auth/settings/userManagement'),
);
const AuditLog = lazy(() => import('@pages/auth/settings/auditLog'));

// Settings - CMS Pages
const EnhanaceEditPage = lazy(() =>
  import('@pages/auth/settings/cmsPages/cmsPageModal').then((module) => ({
    default: module.EnhanaceEditPage,
  })),
);
// ============================================================================
// LAZY IMPORTS - REPORTS AND ANALYTICS
// ============================================================================
const ReportsAndAnalytics = lazy(
  () => import('@pages/auth/reportsAndAnalytics'),
);
// ============================================================================
// LAZY IMPORTS - OTHER
// ============================================================================
const AuthExploreRegistries = lazy(
  () => import('@pages/auth/exploreRegistries'),
);
const ErrorElements = lazy(() => import('@pages/errorElements'));

// ============================================================================
// ROUTER CONFIGURATION
// ============================================================================
const router = createBrowserRouter([
  {
    path: '/',
    element: <ProvidersWithRouter />,
    errorElement: <ErrorElements />,
    children: [
      // ======================================================================
      // HOME ROUTE
      // ======================================================================
      {
        index: true,
        element: (
          <GuestLayout>
            <Home />
          </GuestLayout>
        ),
      },

      // ======================================================================
      // GUEST ROUTES
      // ======================================================================
      {
        path: '/',
        element: <GuestLayout />,
        children: [
          {
            path: ROUTEMAP.EXPLORE_REGISTRIES_ROUTE,
            element: <ExploreRegistries />,
            children: [
              { path: ROUTEMAP.INSTITUTES_ROUTE, element: <Institutes /> },
              { path: ROUTEMAP.IRC_REGISTRY_ROUTE, element: <IrcRegistry /> },
              {
                path: ROUTEMAP.MEMBERS_REGISTRY_ROUTE,
                element: <MembersRegistry />,
              },
              {
                path: ROUTEMAP.RESEARCHERS_REGISTRY_ROUTE,
                element: <ResearchersRegistry />,
              },
            ],
          },
          {
            path: ROUTEMAP.EXPLORE_REGISTRIES_INSTITUTES_DETAIL_ROUTE,
            element: <InstituteDetail />,
          },
          { path: RESEARCH_REGISTRY_ROUTE, element: <ResearchRegistryPage /> },
          {
            path: RESEARCH_REGISTRY_DETAIL_ROUTE,
            element: <ResearchRegistryDetailPage />,
          },
          { path: ROUTEMAP.CMS_PAGE_ROUTE, element: <CmsContentPage /> },
          { path: ROUTEMAP.ANNOUNCEMENT_ROUTE, element: <Announcement /> },
          { path: ROUTEMAP.FAQ_ROUTE, element: <FAQs /> },
          { path: ROUTEMAP.ABOUT_ROUTE, element: <About /> },
          { path: ROUTEMAP.CONTACT_US_ROUTE, element: <ContactUs /> },
          { path: ROUTEMAP.ANNOUNCEMENT_DETAIL_ROUTE, element: <Detail /> },
        ],
      },

      // ======================================================================
      // PRE-AUTH ROUTES (Login, Register, etc.)
      // ======================================================================
      {
        path: '/',
        element: (
          <PreAuthWrapper>
            <PreAuthLayout />
          </PreAuthWrapper>
        ),
        children: [
          { path: ROUTEMAP.GET_STARTED_ROUTE, element: <CheckEmail /> },
          { path: ROUTEMAP.LOGIN_ROUTE, element: <Login /> },
          { path: ROUTEMAP.REGISTER_ROUTE, element: <Register /> },
          { path: ROUTEMAP.FORGOT_PASSWORD_ROUTE, element: <ForgotPassword /> },
          {
            path: ROUTEMAP.PASSWORD_RESET_ROUTE,
            element: <VerifyPasswordReset />,
          },
          { path: ROUTEMAP.VERIFY_USER_ROUTE, element: <VerifyUser /> },
          {
            path: ROUTEMAP.VERIFY_LOGIN_OTP_ROUTE,
            element: <LoginOtpVerification />,
          },
          { path: ROUTEMAP.VERIFY_ACCOUNT_ROUTE, element: <VerifyAccount /> },
          {
            path: ROUTEMAP.VERIFY_ACCOUNT_FAIL_ROUTE,
            element: <VerificationLinkExpired />,
          },
          {
            path: ROUTEMAP.RESET_PASSWORD_LINK_EXPIRED_ROUTE,
            element: <VerificationLinkExpired isResetPassword />,
          },
          { path: ROUTEMAP.EMAIL_VERIFIED, element: <EmailVerified /> },
          { path: ROUTEMAP.PASSWORD_SUCCESS, element: <PasswordSuccess /> },
          { path: ROUTEMAP.RESET_PASSWORD, element: <PasswordReset /> },
        ],
      },

      // ======================================================================
      // PROFILE COMPLETION ROUTES
      // ======================================================================
      {
        path: ROUTEMAP.COMPLETE_PROFILE_ROUTE,
        element: (
          <AuthWrapper>
            <PreAuthLayout />
          </AuthWrapper>
        ),
        errorElement: <ErrorElements />,
        children: [
          {
            path: ROUTEMAP.COMPLETE_PROFILE_ROUTE,
            element: <CompleteProfile />,
          },
        ],
      },
      {
        path: ROUTEMAP.EDIT_PROFILE_ROUTE,
        element: <AuthLayout />,
        errorElement: <ErrorElements />,
        children: [
          { path: ROUTEMAP.EDIT_PROFILE_ROUTE, element: <EditProfile /> },
        ],
      },

      // ======================================================================
      // IRC REGISTRATION ROUTES
      // ======================================================================
      {
        path: '/irc',
        element: <AuthLayout />,
        errorElement: <ErrorElements />,
        children: [
          { path: ROUTEMAP.IRC_GET_STARTED, element: <IrcGetStarted /> },
          { path: ROUTEMAP.COMPLETE_REGISTER_IRC, element: <IrcProfile /> },
        ],
      },

      // ======================================================================
      // AUTHENTICATED ROUTES
      // ======================================================================
      {
        path: '/auth',
        element: <AuthLayout />,
        errorElement: <ErrorElements />,
        children: [
          // Main Dashboard
          {
            path: ROUTEMAP.AUTH_DASHBOARD,
            errorElement: <ErrorElements />,
            element: <Dashboard />,
          },

          // User Management
          {
            path: ROUTEMAP.AUTH_ACCOUNT_MANAGEMENT_ROUTE,
            element: <AccountManagement />,
          },
          { path: ROUTEMAP.AUTH_USERS, element: <Users /> },
          { path: ROUTEMAP.AUTH_USER_PROFILE, element: <UserProfile /> },

          // Protocols & Meetings
          { path: ROUTEMAP.AUTH_PROTOCOLS_MODULE, element: <Protocols /> },
          {
            path: ROUTEMAP.AUTH_ASSIGNED_PROTOCOLS_MODULE,
            element: <AssignedProtocols />,
          },
          {
            path: ROUTEMAP.AUTH_PROTOCOL_FEES_ROUTE,
            element: <ProtocolFees />,
          },
          {
            path: ROUTEMAP.AUTH_PROTOCOL_FEES_DETAIL_ROUTE,
            element: <ProtocolFeeDetail />,
          },
          {
            path: ROUTEMAP.AUTH_REVIEWERS_ROUTE,
            element: <Reviewers />,
          },
          {
            path: ROUTEMAP.AUTH_REVIEWER_DETAIL_ROUTE,
            element: <ReviewerDetail />,
          },
          {
            path: ROUTEMAP.AUTH_REVIEWER_PROTOCOLS_ROUTE,
            element: <ReviewerProtocols />,
          },
          {
            path: ROUTEMAP.AUTH_REVIEWER_PAYMENTS_ROUTE,
            element: <ReviewerPayments />,
          },
          {
            path: ROUTEMAP.AUTH_MY_REVIEW_PAYMENTS_ROUTE,
            element: <MyReviewPayments />,
          },
          {
            path: ROUTEMAP.AUTH_NOTIFICATIONS_ROUTE,
            element: <Notifications />,
          },
          { path: ROUTEMAP.AUTH_MEETING_ROUTE, element: <Meeting /> },
          {
            path: ROUTEMAP.AUTH_MEETING_SCHEDULE,
            element: <EnhancedMeetingsForm />,
          },
          {
            path: ROUTEMAP.AUTH_MEETING_SCHEDULE_EDIT,
            element: <EnhancedMeetingsForm />,
          },
          {
            path: ROUTEMAP.AUTH_MEETING_VIEW,
            element: <MeetingDetails />,
          },
          {
            path: ROUTEMAP.AUTH_MEETING_AGENDA,
            element: <MeetingAgendaPage />,
          },
          {
            path: ROUTEMAP.AUTH_MONITORING_ROUTE,
            element: <MonitoringVisit />,
          },
          {
            path: ROUTEMAP.AUTH_MONITORING_SCHEDULE,
            element: <EnhancedMonitoringForm />,
          },
          {
            path: ROUTEMAP.AUTH_MONITORING_VIEW,
            element: <MonitoringVisitDetails />,
          },
          {
            path: ROUTEMAP.AUTH_MONITORING_SCHEDULE_EDIT,
            element: <EnhancedMonitoringForm />,
          },

          { path: ROUTEMAP.AUTH_TRAINING_ROUTE, element: <Trainings /> },

          // Protocol Actions
          {
            path: ROUTEMAP.PROTOCOL_SUBMISSION_FORM_ROUTE,
            element: (
              <Suspense fallback={<CustomLoader />}>
                <CreateProtocol />
              </Suspense>
            ),
            errorElement: <ErrorElements />,
          },
          {
            path: ROUTEMAP.PROTOCOL_REVIEW_ROUTE,
            element: (
              <Suspense fallback={<CustomLoader />}>
                <ProtocolReview />
              </Suspense>
            ),
          },
          {
            path: ROUTEMAP.PROTOCOL_REVIEW_POST_APPROVAL_ROUTE,
            element: (
              <Suspense fallback={<CustomLoader />}>
                <ProtocolReviewPostApproval />
              </Suspense>
            ),
          },
          {
            path: ROUTEMAP.PROTOCOL_REVIEW_POST_APPROVAL_FORM_ROUTE,
            element: (
              <Suspense fallback={<CustomLoader />}>
                <ProtocolReviewPostApprovalForm />
              </Suspense>
            ),
          },

          // Announcements
          {
            path: ROUTEMAP.SUPERADMIN_ANNOUNCEMENT_ROUTE,
            element: <Announcements />,
          },
          {
            path: ROUTEMAP.SUPERADMIN_ANNOUNCEMENT_DETAIL_ROUTE,
            element: <DetailPage />,
          },
          {
            path: ROUTEMAP.SUPERADMIN_ANNOUNCEMENT_FORM_ROUTE,
            element: <AnnouncementForm />,
          },
          {
            path: ROUTEMAP.SUPERADMIN_ANNOUNCEMENT_EDIT_FORM_ROUTE,
            element: <AnouncementEditForm />,
          },

          // IRC Management
          { path: ROUTEMAP.ALL_IRCS_ROUTE, element: <AllIRCs /> },

          // Explore Registries (Authenticated)
          {
            path: ROUTEMAP.AUTH_EXPLORE_REGISTRIES_ROUTE,
            element: <AuthExploreRegistries />,
            children: [
              { path: ROUTEMAP.INSTITUTES_ROUTE, element: <Institutes /> },
              { path: ROUTEMAP.IRC_REGISTRY_ROUTE, element: <IrcRegistry /> },
              {
                path: ROUTEMAP.MEMBERS_REGISTRY_ROUTE,
                element: <MembersRegistry />,
              },
              {
                path: ROUTEMAP.RESEARCHERS_REGISTRY_ROUTE,
                element: <ResearchersRegistry />,
              },
            ],
          },

          {
            path: ROUTEMAP.AUTH_EXPLORE_REGISTRIES_INSTITUTES_DETAIL_ROUTE,
            element: <InstituteDetail />,
          },

          // IRC Review Routes
          {
            path: ROUTEMAP.AUTH_IRC_REGISTER_REVIEW_ROUTE,
            element: <IrcRegisterReview />,
            children: [
              {
                path: ROUTEMAP.AUTH_IRC_SUMMARY_ROUTE,
                element: (
                  <Suspense fallback={<IrcTabSkeleton />}>
                    <IrcSummary />
                  </Suspense>
                ),
              },
              {
                path: ROUTEMAP.AUTH_IRC_DETAIL_ROUTE,
                element: (
                  <Suspense fallback={<IrcTabSkeleton />}>
                    <IrcDetails />
                  </Suspense>
                ),
              },
              {
                path: ROUTEMAP.AUTH_REASEARCH_PROFILE_ROUTE,
                element: (
                  <Suspense fallback={<IrcTabSkeleton />}>
                    <ResearchProfile />
                  </Suspense>
                ),
              },
              {
                path: ROUTEMAP.AUTH_IRC_MEMBER_ROUTE,
                element: (
                  <Suspense fallback={<IrcTabSkeleton />}>
                    <IrcMembership />
                  </Suspense>
                ),
              },
              {
                path: ROUTEMAP.AUTH_IRC_SUPPORTING_DOCUMENTS_ROUTE,
                element: (
                  <Suspense fallback={<IrcTabSkeleton />}>
                    <IrcSupportingDocuments />
                  </Suspense>
                ),
              },
              {
                path: ROUTEMAP.AUTH_PHYSICAL_VISIT_ROUTE,
                element: (
                  <Suspense fallback={<IrcTabSkeleton />}>
                    <PhysicalVisit />
                  </Suspense>
                ),
              },
            ],
          },

          // ================================================================
          // SETTINGS ROUTES
          // ================================================================

          // Main Settings
          { path: ROUTEMAP.AUTH_SETTINGS, element: <Settings /> },
          { path: ROUTEMAP.AUTH_SETTINGS_BRANDING, element: <Settings /> },

          // Basic Data Settings
          {
            path: ROUTEMAP.AUTH_SETTINGS_DESIGNATION,
            element: <Designations />,
          },
          {
            path: ROUTEMAP.AUTH_SETTINGS_ACCREDIATING_AGENCY,
            element: <AccrediatingAgencies />,
          },
          { path: ROUTEMAP.AUTH_SETTINGS_DEPARTMENT, element: <Department /> },
          {
            path: ROUTEMAP.AUTH_SETTINGS_EXPERTISE,
            element: <TechnicalExpertises />,
          },
          { path: ROUTEMAP.AUTH_SETTINGS_DEGREE, element: <Degree /> },
          {
            path: ROUTEMAP.AUTH_SETTINGS_INSTITUTIONS_TYPE,
            element: <InstitutionType />,
          },
          {
            path: ROUTEMAP.AUTH_SETTINGS_INSTITUTION,
            element: <Institutions />,
          },
          {
            path: ROUTEMAP.AUTH_SETTINGS_TRANING_CERTIFICATES,
            element: <TrainingCertificate />,
          },
          {
            path: ROUTEMAP.AUTH_SETTINGS_WORKING_STATUS,
            element: <WorkingStatus />,
          },

          // Platform Configuration
          {
            path: ROUTEMAP.AUTH_SETTINGS_GENERAL_SETTING,
            element: <GeneralSettingForm />,
          },
          {
            path: ROUTEMAP.AUTH_SETTINGS_PROTOCOLS_SETTING,
            element: <EnhancedProtocolSettingForm />,
          },
          {
            path: ROUTEMAP.AUTH_PROTOCOLS_PAYMENT_SETTING,
            element: <PaymentSettings />,
          },
          {
            path: ROUTEMAP.AUTH_PROTOCOLS_USD_PAYMENT_SETTING,
            element: <USDPaymentSettings />,
          },
          {
            path: ROUTEMAP.AUTH_SETTINGS_IRC_APPROVAL,
            element: <IrcApprovalForm />,
          },
          {
            path: ROUTEMAP.AUTH_SETTINGS_NOTIFICATION_EMAIL,
            element: <NotificationEmailForm />,
          },

          // Protocol Settings
          {
            path: ROUTEMAP.AUTH_PROTOCOL_SETTINGS,
            element: <ProtocolFields />,
          },
          {
            path: ROUTEMAP.AUTH_PROTOCOL_FIELD_SETTINGS,
            element: <ProtocolSettingFields />,
          },
          {
            path: ROUTEMAP.AUTH_PROTOCOL_SPONSOR_FIELD,
            element: <SponsorSettingFields />,
          },
          { path: ROUTEMAP.AUTH_SETTINGS_FIELDS, element: <Fields /> },

          // Dynamic Notifications
          {
            path: ROUTEMAP.AUTH_SETTINGS_DYNAMIC_NOTIFICATION,
            element: <DynamicNotification />,
          },
          {
            path: ROUTEMAP.AUTH_SETTINGS_DYNAMIC_NOTIFICATION_UPDATE,
            element: <NotificationUpdateForm />,
          },
          {
            path: ROUTEMAP.AUTH_SETTINGS_DYNAMIC_NOTIFICATION_ADD,
            element: <NotificationUpdateForm />,
          },

          // CMS Pages
          {
            path: ROUTEMAP.AUTH_TERMS_OF_USE_PAGES,
            element: <EnhanaceEditPage />,
          },
          {
            path: ROUTEMAP.AUTH_PRIVACY_POLICY_PAGES,
            element: <EnhanaceEditPage />,
          },

          // User Management & Audit
          {
            path: ROUTEMAP.AUTH_SETTINGS_USER_MANAGEMENT,
            element: <UserManagement />,
          },
          { path: ROUTEMAP.AUTH_SETTINGS_AUDIT_LOG, element: <AuditLog /> },
          // Report & Analytics
          {
            path: ROUTEMAP.AUTH_REPORTS_AND_ANALYTICS_ROUTE,
            element: <ReportsAndAnalytics />,
          },
          // Catch-all for auth routes
          { path: '/auth/*', element: <ErrorElements /> },
        ],
      },

      // ======================================================================
      // ERROR ROUTES
      // ======================================================================
      { path: '*', element: <ErrorElements /> },
      { path: ROUTEMAP.ISERROR, element: <ErrorElements /> },
    ],
  },
]);

export default router;

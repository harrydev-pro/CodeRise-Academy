import { lazy } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";

import PublicLayout from "../layouts/PublicLayout";
import SharedLayout from "../layouts/SharedLayout";
import AuthLayout from "../layouts/AuthLayout";
import StudentLayout from "../layouts/StudentLayout";
import AdminLayout from "../layouts/AdminLayout";

import Home from "../pages/public/Home";
const About = lazy(() => import("../pages/public/About"));
const Contact = lazy(() => import("../pages/public/Contact"));
const Programs = lazy(() => import("../pages/public/Programs"));
const ProgramDetails = lazy(() => import("../pages/public/ProgramDetails"));
const NotFound = lazy(() => import("../pages/public/NotFound"));
const Privacy = lazy(() => import("../pages/public/Privacy"));

const Register = lazy(() => import("../pages/auth/Register"));
const Login = lazy(() => import("../pages/auth/Login"));
const VerifyEmail = lazy(() => import("../pages/auth/VerifyEmail"));
const ForgotPassword = lazy(() => import("../pages/auth/ForgetPassword"));
const ResetPassword = lazy(() => import("../pages/auth/ResetPassword"));

const Dashboard = lazy(() => import("../pages/student/Dashboard"));
const Profile = lazy(() => import("../pages/student/Profile"));
const MyLearning = lazy(() => import("../pages/student/MyLearning"));
const MyApplications = lazy(() => import("../pages/student/MyApplications"));
const MySubmissions = lazy(() => import("../pages/student/MySubmissions"));
const MyResults = lazy(() => import("../pages/student/MyResults"));
const Notifications = lazy(() => import("../pages/student/Notifications"));
const MyVideoCourses = lazy(() => import("../pages/student/MyVideoCourses"));
const MyReview = lazy(() => import("../pages/student/MyReview"));

const FreeLearning = lazy(() => import("../pages/free-learning/FreeLearning"));
const TrackDetails = lazy(() => import("../pages/free-learning/TrackDetails"));
const LessonDetails = lazy(() => import("../pages/free-learning/LessonDetails"));
const QuizPage = lazy(() => import("../pages/free-learning/QuizPage"));
const QuizResults = lazy(() => import("../pages/free-learning/QuizResults"));
const ProjectDetails = lazy(() => import("../pages/free-learning/ProjectDetails"));
const ProjectBrief = lazy(() => import("../pages/free-learning/ProjectBrief"));
const ProjectSubmission = lazy(() => import("../pages/free-learning/ProjectSubmissions"));
const TrackCertificate = lazy(() => import("../pages/free-learning/TrackCertificate"));
const VerifyCertificate = lazy(() => import("../pages/free-learning/VerifyCertificate"));
const SiteTour = lazy(() => import("../pages/public/SiteTour"));

const VideoCourseCatalog = lazy(() => import("../pages/video-courses/VideoCourseCatalog"));
const VideoCourseDetails = lazy(() => import("../pages/video-courses/VideoCourseDetails"));
const VideoCourseCheckout = lazy(() => import("../pages/video-courses/VideoCourseCheckout"));
const VideoLessonPlayer = lazy(() => import("../pages/video-courses/VideoLessonPlayer"));
const PaymentReturn = lazy(() => import("../pages/payments/PaymentReturn"));

import CommunityLayout from "../layouts/CommunityLayout";

// Every page except Home is loaded when it is first opened, so a visitor only downloads the
// code for the pages they use (the layouts show a small loader while a page loads).
const CollaborationDetails = lazy(() => import("../pages/community/teams/CollaborationDetails"));
const CreateTeam = lazy(() => import("../pages/community/teams/CreateTeam"));
const TeamWorkspaceLayout = lazy(() => import("../pages/community/teams/TeamWorkspaceLayout"));
const TeamOverview = lazy(() => import("../pages/community/teams/TeamOverview"));
const TeamTasks = lazy(() => import("../pages/community/teams/TeamTasks"));
const TeamChat = lazy(() => import("../pages/community/teams/TeamChat"));
const TeamFiles = lazy(() => import("../pages/community/teams/TeamFiles"));
const TeamSubmission = lazy(() => import("../pages/community/teams/TeamSubmission"));
const CommunityProjectDetails = lazy(() => import("../pages/community/projects/ProjectDetails"));
const CommunityProjectSubmission = lazy(() => import("../pages/community/projects/ProjectSubmission"));
const MyCommunityProjects = lazy(() => import("../pages/community/projects/MyCommunityProjects"));
const HackathonDetails = lazy(() => import("../pages/community/hackathons/HackathonDetails"));
const HackathonWorkspace = lazy(() => import("../pages/community/hackathons/HackathonWorkspace"));
const HackathonSubmission = lazy(() => import("../pages/community/hackathons/HackathonSubmission"));
const CommunityProfile = lazy(() => import("../pages/community/profile/CommunityProfile"));
const People = lazy(() => import("../pages/community/People"));
const CompetitionDetails = lazy(() => import("../pages/community/competitions/CompetitionDetails"));
const CompetitionRegistration = lazy(() => import("../pages/community/competitions/CompetitionRegistration"));
const CompetitionCheckout = lazy(() => import("../pages/community/competitions/CompetitionCheckout"));
const CompetitionResults = lazy(() => import("../pages/community/competitions/CompetitionResults"));
const CompetitionEntry = lazy(() => import("../pages/community/competitions/CompetitionEntry"));
const PremiumPlans = lazy(() => import("../pages/premium/PremiumPlans"));
const PremiumCheckout = lazy(() => import("../pages/premium/PremiumCheckout"));
const Subscription = lazy(() => import("../pages/premium/Subscription"));
const CommunityHome = lazy(() => import("../pages/community/CommunityHome"));
const CommunityComingSoon = lazy(() => import("../pages/community/CommunityComingSoon"));
const ProjectLibrary = lazy(() => import("../pages/community/ProjectLibrary"));
const CollaborationLibrary = lazy(() => import("../pages/community/CollaborationLibrary"));
const HackathonListing = lazy(() => import("../pages/community/HackathonListing"));
const CompetitionListing = lazy(() => import("../pages/community/CompetitionListing"));
const ProjectShowcase = lazy(() => import("../pages/community/ProjectShowcase"));
const Leaderboard = lazy(() => import("../pages/community/Leaderboard"));
const Announcements = lazy(() => import("../pages/community/Announcements"));
const MyActivities = lazy(() => import("../pages/community/MyActivities"));

const ApplicationForm = lazy(() => import("../pages/applications/ApplicationForm"));
const ApplicationConfirmation = lazy(() => import("../pages/applications/ApplicationConfirmation"));
// The admin dashboard is loaded only when an administrator opens it, so students never
// download it (App.jsx shows a loader while a page loads).
const AdminOverview = lazy(() => import("../pages/admin/AdminOverview"));
const AdminReviews = lazy(() => import("../pages/admin/AdminReviews"));
const AdminUsers = lazy(() => import("../pages/admin/AdminUsers"));
const AdminUserDetail = lazy(() => import("../pages/admin/AdminUserDetail"));
const AdminPrograms = lazy(() => import("../pages/admin/AdminPrograms"));
const AdminProgramEditor = lazy(() => import("../pages/admin/AdminProgramEditor"));
const AdminLearning = lazy(() => import("../pages/admin/AdminLearning"));
const AdminTrackEditor = lazy(() => import("../pages/admin/AdminTrackEditor"));
const AdminTopicEditor = lazy(() => import("../pages/admin/AdminTopicEditor"));
const AdminProjects = lazy(() => import("../pages/admin/AdminProjects"));
const AdminProjectEditor = lazy(() => import("../pages/admin/AdminProjectEditor"));
const ReviewSubmissions = lazy(() => import("../pages/admin/ReviewSubmissions"));
const AdminVideoCourses = lazy(() => import("../pages/admin/AdminVideoCourses"));
const AdminVideoCourseEditor = lazy(() => import("../pages/admin/AdminVideoCourseEditor"));
const ReviewApplications = lazy(() => import("../pages/admin/ReviewApplications"));
const AdminPayments = lazy(() => import("../pages/admin/AdminPayments"));
const AdminReports = lazy(() => import("../pages/admin/AdminReports"));
const AdminActivity = lazy(() => import("../pages/admin/AdminActivity"));
const AdminCommunityOverview = lazy(() => import("../pages/admin/community/AdminCommunityOverview"));
const AdminCommunityProjects = lazy(() => import("../pages/admin/community/AdminCommunityProjects"));
const AdminCommunityProjectEditor = lazy(() => import("../pages/admin/community/AdminProjectEditor"));
const AdminCommunityAnalytics = lazy(() => import("../pages/admin/community/manage/AdminCommunityAnalytics"));
const AdminCommunityAnnouncements = lazy(() => import("../pages/admin/community/manage/AdminCommunityAnnouncements"));
const AdminPostMaker = lazy(() => import("../pages/admin/community/manage/AdminPostMaker"));
const AdminCommunityMembers = lazy(() => import("../pages/admin/community/manage/AdminCommunityMembers"));
const AdminCommunityJudges = lazy(() => import("../pages/admin/community/manage/AdminCommunityJudges"));
const AdminCommunityPremiumPlans = lazy(() => import("../pages/admin/community/manage/AdminCommunityPremiumPlans"));
const AdminCommunitySubscriptions = lazy(() => import("../pages/admin/community/manage/AdminCommunitySubscriptions"));
const AdminCommunityBadges = lazy(() => import("../pages/admin/community/manage/AdminCommunityBadges"));
const AdminCommunityPoints = lazy(() => import("../pages/admin/community/manage/AdminCommunityPoints"));
const AdminCommunityLeaderboard = lazy(() => import("../pages/admin/community/manage/AdminCommunityLeaderboard"));
const AdminCommunitySettings = lazy(() => import("../pages/admin/community/manage/AdminCommunitySettings"));
const AdminCommunityModeration = lazy(() => import("../pages/admin/community/manage/AdminCommunityModeration"));
const AdminCollaborations = lazy(() => import("../pages/admin/community/events/AdminCollaborations"));
const AdminCollaborationEditor = lazy(() => import("../pages/admin/community/events/AdminCollaborationEditor"));
const AdminTeams = lazy(() => import("../pages/admin/community/events/AdminTeams"));
const AdminHackathons = lazy(() => import("../pages/admin/community/events/AdminHackathons"));
const AdminHackathonEditor = lazy(() => import("../pages/admin/community/events/AdminHackathonEditor"));
const AdminHackathonParticipants = lazy(() => import("../pages/admin/community/events/AdminHackathonParticipants"));
const AdminHackathonSubmissions = lazy(() => import("../pages/admin/community/events/AdminHackathonSubmissions"));
const AdminCompetitions = lazy(() => import("../pages/admin/community/review/AdminCompetitions"));
const AdminCompetitionEditor = lazy(() => import("../pages/admin/community/review/AdminCompetitionEditor"));
const AdminCompetitionParticipants = lazy(() => import("../pages/admin/community/review/AdminCompetitionParticipants"));
const AdminCompetitionResults = lazy(() => import("../pages/admin/community/review/AdminCompetitionResults"));
// /admin/community/payments is now the Community tab of /admin/payments.
const CommunityPaymentsRedirect = lazy(() => import("../pages/admin/CommunityPaymentsRedirect"));
const AdminSubmissions = lazy(() => import("../pages/admin/community/review/AdminSubmissions"));
const AdminSubmissionReview = lazy(() => import("../pages/admin/community/review/AdminSubmissionReview"));

// Admin Community screens not built yet show a placeholder instead of the 404 page.
const adminCommunityPending = (title) => (
  <CommunityComingSoon title={title} backTo="/admin/community" backLabel="Back to Community overview" />
);

// Older notifications linked to /community/collaborations/:id; the page lives at
// /community/collaborate/:id. Keep the rest of the path, the query and the hash.
function CollaborationsRedirect() {
  const { pathname, search, hash } = useLocation();
  const target = pathname.replace(/^\/community\/collaborations(?=\/|$)/, "/community/collaborate");
  return <Navigate to={`${target}${search}${hash}`} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/tour" element={<SiteTour />} />
        <Route path="/verify-certificate" element={<VerifyCertificate />} />
        <Route path="/verify-certificate/:number" element={<VerifyCertificate />} />
      </Route>

      {/* Shared pages: inside the dashboard for signed-in students, the public site for everyone else. */}
      <Route element={<SharedLayout />}>
        <Route path="/payments/return" element={<PaymentReturn />} />
        <Route path="/programs" element={<Programs />} />
        <Route path="/programs/:programId" element={<ProgramDetails />} />
        <Route path="/apply/:programId" element={<ApplicationForm />} />
        <Route path="/application-confirmation" element={<ApplicationConfirmation />} />
        <Route path="/application-confirmation/:applicationId" element={<ApplicationConfirmation />} />
        <Route path="/video-courses" element={<VideoCourseCatalog />} />
        <Route path="/video-courses/:courseId/checkout" element={<VideoCourseCheckout />} />
        <Route path="/video-courses/:courseId" element={<VideoCourseDetails />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>

      <Route element={<StudentLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/my-learning" element={<MyLearning />} />
        <Route path="/my-applications" element={<MyApplications />} />
        <Route path="/my-submissions" element={<MySubmissions />} />
        <Route path="/my-results" element={<MyResults />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/my-video-courses" element={<MyVideoCourses />} />
        <Route path="/my-review" element={<MyReview />} />
        <Route path="/free-learning" element={<FreeLearning />} />
        <Route path="/free-learning/:trackId" element={<TrackDetails />} />
        <Route path="/free-learning/:trackId/lessons/:lessonId" element={<LessonDetails />} />
        <Route path="/free-learning/:trackId/quizzes/:quizId" element={<QuizPage />} />
        <Route path="/free-learning/:trackId/quizzes/:quizId/results" element={<QuizResults />} />
        <Route path="/free-learning/:trackId/projects" element={<ProjectDetails />} />
        <Route path="/free-learning/:trackId/projects/:projectId" element={<ProjectBrief />} />
        <Route path="/free-learning/:trackId/projects/:projectId/submit" element={<ProjectSubmission />} />
        <Route path="/free-learning/:trackId/certificate" element={<TrackCertificate />} />
        <Route path="/video-courses/:courseId/lessons/:lessonId" element={<VideoLessonPlayer />} />

        {/* Community: Home is built; the other screens show a placeholder until they are. */}
        <Route path="/community" element={<CommunityLayout />}>
          <Route index element={<CommunityHome />} />
          <Route path="projects" element={<ProjectLibrary />} />
          <Route path="projects/:slug" element={<CommunityProjectDetails />} />
          <Route path="projects/:slug/submit" element={<CommunityProjectSubmission />} />
          <Route path="projects/*" element={<CommunityComingSoon title="Projects" />} />
          <Route path="my-projects" element={<MyCommunityProjects />} />
          <Route path="collaborate" element={<CollaborationLibrary />} />
          <Route path="collaborate/:id" element={<CollaborationDetails />} />
          <Route path="collaborate/:id/team/new" element={<CreateTeam />} />
          <Route path="collaborate/*" element={<CommunityComingSoon title="Collaborate" />} />
          <Route path="collaborations" element={<CollaborationsRedirect />} />
          <Route path="collaborations/:id" element={<CollaborationsRedirect />} />
          <Route path="collaborations/*" element={<CollaborationsRedirect />} />
          <Route path="teams/:teamId" element={<TeamWorkspaceLayout />}>
            <Route index element={<TeamOverview />} />
            <Route path="tasks" element={<TeamTasks />} />
            <Route path="chat" element={<TeamChat />} />
            <Route path="files" element={<TeamFiles />} />
            <Route path="submission" element={<TeamSubmission />} />
          </Route>
          <Route path="teams/*" element={<CommunityComingSoon title="Team Workspace" />} />
          <Route path="hackathons" element={<HackathonListing />} />
          <Route path="hackathons/:id" element={<HackathonDetails />} />
          <Route path="hackathons/:id/workspace" element={<HackathonWorkspace />} />
          <Route path="hackathons/:id/submit" element={<HackathonSubmission />} />
          <Route path="hackathons/*" element={<CommunityComingSoon title="Hackathons" />} />
          <Route path="competitions" element={<CompetitionListing />} />
          <Route path="competitions/:id" element={<CompetitionDetails />} />
          <Route path="competitions/:id/register" element={<CompetitionRegistration />} />
          <Route path="competitions/:id/checkout" element={<CompetitionCheckout />} />
          <Route path="competitions/:id/results" element={<CompetitionResults />} />
          <Route path="competitions/:id/entry" element={<CompetitionEntry />} />
          <Route path="competitions/*" element={<CommunityComingSoon title="Competitions" />} />
          <Route path="showcase" element={<ProjectShowcase />} />
          <Route path="u/:username" element={<CommunityProfile />} />
          <Route path="leaderboard" element={<Leaderboard />} />
          <Route path="people" element={<People />} />
          <Route path="announcements" element={<Announcements />} />
          <Route path="activities" element={<MyActivities />} />
          <Route path="*" element={<CommunityComingSoon title="Community" />} />
        </Route>
        <Route path="/premium" element={<PremiumPlans />} />
        <Route path="/premium/checkout" element={<PremiumCheckout />} />
        <Route path="/account/subscription" element={<Subscription />} />
      </Route>

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminOverview />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="users/:userId" element={<AdminUserDetail />} />
        <Route path="programs" element={<AdminPrograms />} />
        <Route path="programs/:programId" element={<AdminProgramEditor />} />
        <Route path="learning" element={<AdminLearning />} />
        <Route path="learning/:trackId" element={<AdminTrackEditor />} />
        <Route path="topics/:topicId" element={<AdminTopicEditor />} />
        <Route path="projects" element={<AdminProjects />} />
        <Route path="projects/:projectId" element={<AdminProjectEditor />} />
        <Route path="submissions" element={<ReviewSubmissions />} />
        <Route path="video-courses" element={<AdminVideoCourses />} />
        <Route path="video-courses/:courseId" element={<AdminVideoCourseEditor />} />
        <Route path="applications" element={<ReviewApplications />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="activity" element={<AdminActivity />} />
        <Route path="notifications" element={<Notifications />} />

        <Route path="community" element={<AdminCommunityOverview />} />
        <Route path="community/analytics" element={<AdminCommunityAnalytics />} />
        <Route path="community/projects" element={<AdminCommunityProjects />} />
        <Route path="community/projects/new" element={<AdminCommunityProjectEditor />} />
        <Route path="community/projects/:projectId/edit" element={<AdminCommunityProjectEditor />} />
        <Route path="community/projects/*" element={adminCommunityPending("Community projects")} />
        <Route path="community/collaborations" element={<AdminCollaborations />} />
        <Route path="community/collaborations/new" element={<AdminCollaborationEditor />} />
        <Route path="community/collaborations/:id/edit" element={<AdminCollaborationEditor />} />
        <Route path="community/collaborations/*" element={adminCommunityPending("Collaborations")} />
        <Route path="community/teams" element={<AdminTeams />} />
        <Route path="community/hackathons" element={<AdminHackathons />} />
        <Route path="community/hackathons/new" element={<AdminHackathonEditor />} />
        <Route path="community/hackathons/:id/edit" element={<AdminHackathonEditor />} />
        <Route path="community/hackathons/:id/participants" element={<AdminHackathonParticipants />} />
        <Route path="community/hackathons/:id/submissions" element={<AdminHackathonSubmissions />} />
        <Route path="community/hackathons/*" element={adminCommunityPending("Hackathons")} />
        <Route path="community/competitions" element={<AdminCompetitions />} />
        <Route path="community/competitions/new" element={<AdminCompetitionEditor />} />
        <Route path="community/competitions/:competitionId/edit" element={<AdminCompetitionEditor />} />
        <Route path="community/competitions/:competitionId/participants" element={<AdminCompetitionParticipants />} />
        <Route path="community/competitions/:competitionId/results" element={<AdminCompetitionResults />} />
        <Route path="community/competitions/*" element={adminCommunityPending("Competitions")} />
        <Route path="community/payments" element={<CommunityPaymentsRedirect />} />
        <Route path="community/submissions" element={<AdminSubmissions />} />
        <Route path="community/submissions/:submissionId" element={<AdminSubmissionReview />} />
        <Route path="community/announcements" element={<AdminCommunityAnnouncements />} />
        <Route path="community/post-maker" element={<AdminPostMaker />} />
        <Route path="community/members" element={<AdminCommunityMembers />} />
        <Route path="community/judges" element={<AdminCommunityJudges />} />
        <Route path="community/premium" element={<AdminCommunityPremiumPlans />} />
        <Route path="community/subscriptions" element={<AdminCommunitySubscriptions />} />
        <Route path="community/badges" element={<AdminCommunityBadges />} />
        <Route path="community/points" element={<AdminCommunityPoints />} />
        <Route path="community/leaderboard" element={<AdminCommunityLeaderboard />} />
        <Route path="community/moderation" element={<AdminCommunityModeration />} />
        <Route path="community/settings" element={<AdminCommunitySettings />} />
        <Route path="community/*" element={adminCommunityPending("Community")} />
      </Route>

      <Route path="/student" element={<Navigate to="/dashboard" replace />} />
      <Route path="/404" element={<NotFound />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

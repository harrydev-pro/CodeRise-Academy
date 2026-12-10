import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Check, Clock3, CreditCard, GraduationCap, LockKeyhole, ShieldCheck } from "lucide-react";

import Button from "../../components/common/Button";
import EmptyState from "../../components/common/EmptyState";
import ErrorMessage from "../../components/feedback/ErrorMessage";
import Loader from "../../components/common/Loader";
import { useAuth } from "../../hooks/useAuth";
import { useApiResource } from "../../hooks/useApiResource";
import { api } from "../../services/api/api";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatLongDuration } from "../../utils/formatDuration";

export default function VideoCourseCheckout() {
  const { courseId } = useParams();
  const { user } = useAuth();
  const isStudent = user?.role === "student";
  const courseResource = useApiResource(`/catalog/video-courses/${encodeURIComponent(courseId)}`, "course", null);
  const accessResource = useApiResource(`/video/courses/${encodeURIComponent(courseId)}/access`, null, null, isStudent);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const course = courseResource.data;

  if (courseResource.loading) return <div className="page-container"><Loader label="Preparing checkout…" /></div>;
  if (courseResource.error && !/not found/i.test(courseResource.error)) return <div className="page-container"><ErrorMessage message={courseResource.error} onRetry={courseResource.reload} /></div>;
  if (!course) return <div className="page-container"><EmptyState title="Course not found" description="This course may be unavailable." actionLabel="Browse video courses" actionHref="/video-courses" /></div>;

  const backPath = `/video-courses/${encodeURIComponent(course.id)}`;
  const access = accessResource.data?.access;
  const enrollment = access?.enrollment;
  const lessons = Array.isArray(course.lessons) ? course.lessons : [];

  async function startPayment() {
    setStarting(true);
    setError("");
    try {
      const result = await api.post(`/payments/paystack/initialize/course/${encodeURIComponent(course.id)}`, {});
      const checkoutUrl = result?.authorizationUrl;
      if (!checkoutUrl) throw new Error("Secure checkout is unavailable right now. Please try again.");
      const parsedUrl = new URL(checkoutUrl);
      if (parsedUrl.protocol !== "https:" || parsedUrl.hostname !== "checkout.paystack.com") {
        throw new Error("We couldn't verify the secure payment page. Please contact support.");
      }
      window.location.assign(parsedUrl.href);
    } catch (paymentError) {
      setError(paymentError.message || "We couldn't start secure checkout. Please try again.");
      setStarting(false);
    }
  }

  if (!user) {
    return (
      <div className="page-container vcc-page">
        <Link to={backPath} className="back-link"><ArrowLeft size={17} aria-hidden="true" /> Back to course</Link>
        <section className="vcc-notice">
          <h1>Sign in to continue</h1>
          <p>Your course and payment summary will be ready after you sign in.</p>
          <Link to="/login" state={{ from: `${backPath}/checkout` }} className="btn btn-primary">Sign in</Link>
        </section>
      </div>
    );
  }

  if (!isStudent) {
    return (
      <div className="page-container vcc-page">
        <Link to={backPath} className="back-link"><ArrowLeft size={17} aria-hidden="true" /> Back to course</Link>
        <section className="vcc-notice"><h1>Student checkout</h1><p>Course purchases are available to student accounts.</p></section>
      </div>
    );
  }

  if (accessResource.loading) return <div className="page-container"><Loader label="Checking course access…" /></div>;
  if (accessResource.error && !accessResource.data) return <div className="page-container"><ErrorMessage message={accessResource.error} onRetry={accessResource.reload} /></div>;

  if (course.isFree) {
    return (
      <div className="page-container vcc-page">
        <Link to={backPath} className="back-link"><ArrowLeft size={17} aria-hidden="true" /> Back to course</Link>
        <section className="vcc-notice"><h1>This course is free</h1><p>No payment is needed. Return to the course page to enroll.</p><Link to={backPath} className="btn btn-primary">Return to course</Link></section>
      </div>
    );
  }

  if (enrollment?.status === "active" || access?.canWatch) {
    return (
      <div className="page-container vcc-page">
        <Link to={backPath} className="back-link"><ArrowLeft size={17} aria-hidden="true" /> Back to course</Link>
        <section className="vcc-notice"><span className="vcc-success-mark"><Check size={22} aria-hidden="true" /></span><h1>You already have access</h1><p>This course is ready in your learning library.</p><Link to={lessons[0] ? `${backPath}/lessons/${encodeURIComponent(lessons[0].id)}` : backPath} className="btn btn-primary">Start learning</Link></section>
      </div>
    );
  }

  async function handlePay() {
    await startPayment();
  }

  return (
    <main className="page-container vcc-page">
      <Link to={backPath} className="back-link"><ArrowLeft size={17} aria-hidden="true" /> Back to course</Link>
      <header className="vcc-header">
        <span className="eyebrow">CODERISE CHECKOUT</span>
        <h1>Review your course</h1>
        <p>Confirm the details below, then continue to secure payment.</p>
      </header>

      <div className="vcc-layout">
        <section className="vcc-main" aria-label="Payment details">
          <section className="vcc-panel" aria-labelledby="vcc-method-title">
            <div className="vcc-panel-heading">
              <span className="vcc-icon"><CreditCard size={20} aria-hidden="true" /></span>
              <div><h2 id="vcc-method-title">Payment method</h2><p>Choose secure online payment</p></div>
            </div>
            <div className="vcc-method-option">
              <span className="vcc-method-mark" aria-hidden="true"><CreditCard size={19} /></span>
              <span className="vcc-method-copy"><strong>Online payment</strong><small>Choose from the payment options available in secure checkout.</small></span>
              <span className="vcc-method-badge">SECURE</span>
            </div>
            <div className="vcc-security-note">
              <ShieldCheck size={19} aria-hidden="true" />
              <p><strong>Your payment details stay private.</strong> Card numbers, security codes and bank credentials are entered on the payment provider’s secure page. CodeRise does not collect or store them.</p>
            </div>
          </section>

          <section className="vcc-panel vcc-protection" aria-label="Secure payment process">
            <LockKeyhole size={19} aria-hidden="true" />
            <p>You’ll briefly leave CodeRise to complete payment. After the payment is verified, you’ll return here and course access will update automatically.</p>
          </section>
          {error && <p className="vcc-error" role="alert">{error}</p>}
        </section>

        <aside className="vcc-summary" aria-labelledby="vcc-summary-title">
          <h2 id="vcc-summary-title">Order summary</h2>
          <div className="vcc-course">
            <div className="vcc-course-cover">
              {course.thumbnail ? <img src={course.thumbnail} alt="" /> : <BookOpen size={26} aria-hidden="true" />}
            </div>
            <div className="vcc-course-copy">
              <span>{course.category || "VIDEO COURSE"}</span>
              <h3>{course.title}</h3>
              <p><GraduationCap size={15} aria-hidden="true" /> {course.instructor || "CodeRise Academy"}</p>
            </div>
          </div>
          <div className="vcc-facts">
            <span><BookOpen size={16} aria-hidden="true" /> {lessons.length} lessons</span>
            {(course.duration || course.totalDurationSeconds > 0) && <span><Clock3 size={16} aria-hidden="true" /> {course.duration || formatLongDuration(course.totalDurationSeconds)}</span>}
          </div>
          <dl className="vcc-total">
            <div><dt>Enrollment</dt><dd>After payment</dd></div>
            <div className="vcc-total-due"><dt>Total due today</dt><dd>{formatCurrency(course.price)}</dd></div>
          </dl>
          <Button fullWidth loading={starting} onClick={handlePay}>
            {starting ? "Opening secure payment…" : <>Pay now <ArrowRight size={17} aria-hidden="true" /></>}
          </Button>
          <p className="vcc-small-print">By continuing, you agree to complete payment for this course. Access is granted after payment confirmation.</p>
          <p className="vcc-secured-label"><LockKeyhole size={14} aria-hidden="true" /> Secure payment handoff</p>
        </aside>
      </div>
    </main>
  );
}

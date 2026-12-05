import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Clock3,
  GraduationCap,
  Search,
  Video,
} from "lucide-react";

import { useApiResource } from "../../hooks/useApiResource";
import { useAuth } from "../../hooks/useAuth";
import Loader from "../../components/common/Loader";
import ErrorMessage from "../../components/feedback/ErrorMessage";

import { formatCurrency } from "../../utils/formatCurrency";
import { formatLongDuration } from "../../utils/formatDuration";
import EmptyState from "../../components/common/EmptyState";

export default function VideoCourseCatalog() {
  const { data: courses, loading, error, reload } = useApiResource("/catalog/video-courses", "courses");
  const { user } = useAuth();
  const myCourses = useApiResource("/video/my-courses", "courses", undefined, user?.role === "student");
  const accessByCourse = new Map(myCourses.data.map((item) => [item.course.id, item]));
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const categories = [
    "All",
    ...new Set(
      courses
        .map((course) => course.category || course.track || "General")
        .filter(Boolean),
    ),
  ];

  const filteredCourses = courses.filter((course) => {
    const matchesSearch = [
      course.title,
      course.description,
      course.instructor,
      course.category,
      course.track,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    const courseCategory = course.category || course.track || "General";

    return matchesSearch && (category === "All" || courseCategory === category);
  });

  return (
    <div className="video-catalog-page">
      <section className="page-hero video-catalog-hero">
        <div className="container page-hero-content">
          <span className="eyebrow">CODERISE VIDEO ACADEMY</span>

          <h1>
            Learn practical skills at your own pace.
          </h1>

          <p>
            Explore structured video courses, learn from guided lessons, and
            build your skills with CodeRise Academy.
          </p>

          <a href="#video-course-list" className="btn btn-primary">
            Explore courses <ArrowRight size={17} aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="section-block video-catalog-list" id="video-course-list">
        <div className="container section-heading">
          <div>
            <span className="eyebrow">COURSE LIBRARY</span>
            <h2>Explore video courses</h2>
            <p>These are separate from the full academy training programs.</p>
          </div>

          <span className="count-badge">{filteredCourses.length} courses</span>
        </div>

        <div className="container course-filter-bar video-course-filters">
          <div className="course-search">
            {!search && (
              <Search
                size={19}
                aria-hidden="true"
              />
            )}

            <input
              type="search"
              placeholder="Search courses..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search video courses"
              className="course-search-input"
            />
          </div>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter courses by category"
            className="course-category-select"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {loading ? <Loader label="Loading courses…" /> : error ? <ErrorMessage message={error} onRetry={reload} /> : filteredCourses.length === 0 ? (
          <EmptyState
            title="No courses found"
            description="Try another search term or choose a different category."
          />
        ) : (
          <div className="container video-course-grid cr-stagger">
            {filteredCourses.map((course) => (
              <article
                className="video-course-card"
                key={course.id}
              >
                <div className="video-course-cover">
                  {course.thumbnail ? (
                    <img
                      src={course.thumbnail}
                      alt="video course cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="video-course-cover-placeholder">
                      <Video size={32} aria-hidden="true" />
                      <span>CodeRise Academy</span>
                    </div>
                  )}

                  <span className="video-course-badge">
                    {course.level || "All levels"}
                  </span>

                  {course.isDemo && (
                    <span className="demo-badge">Demo content</span>
                  )}
                </div>

                <div className="video-course-body">
                  <span className="course-category">
                    {course.category || course.track || "Technology"}
                  </span>

                  {accessByCourse.get(course.id)?.enrollment?.status === "active" && (
                    <span className="ui-pill green">Enrolled · {accessByCourse.get(course.id).progress.percentage}% complete</span>
                  )}
                  {accessByCourse.get(course.id)?.enrollment?.status === "pending" && (
                    <span className="ui-pill amber">Access requested</span>
                  )}

                  <h3>{course.title}</h3>

                  <p>
                    {course.description ||
                      "Learn essential concepts through guided video lessons."}
                  </p>

                  <p className="muted-text">{course.lessonCount} lessons</p>

                  <div className="video-course-meta">
                    <span>
                      <GraduationCap size={17} aria-hidden="true" />
                      {course.instructor || "CodeRise Academy"}
                    </span>

                    <div className="video-course-facts">
                      <div className="course-price">
                        {Number(course.price) === 0 ? "Free" : formatCurrency(course.price)}
                      </div>
                      {(course.duration || course.totalDurationSeconds > 0) && <span className="video-course-duration">
                        <Clock3 size={17} aria-hidden="true" />
                        {course.duration || formatLongDuration(course.totalDurationSeconds)}
                      </span>}
                    </div>
                  </div>

                  <div className="video-course-footer">
                    <Link
                      to={`/video-courses/${course.id}`}
                      className="text-link"
                    >
                     <span>{accessByCourse.get(course.id)?.enrollment?.status === "active" ? "Continue course" : "View course"}</span> <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="learning-callout">
        <div>
          <h2>Ready for structured learning?</h2>
          <p>
            Explore the full academy programs if you want a longer, structured
            learning experience.
          </p>
        </div>

        <Link to="/programs" className="btn btn-outline">
          View academy programs
        </Link>
      </section>
    </div>
  );
}

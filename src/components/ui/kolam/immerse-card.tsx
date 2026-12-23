"use client";

import type { ReactNode } from "react";
import "./immerse-card.css";

export interface ImmerseCardProps {
  title: string;
  description: ReactNode;
  /** An <img>, <svg> or icon component. */
  logo?: ReactNode;
  tags?: string[];
  tagsLabel?: string;
  /** Makes the whole card a link. */
  href?: string;
  className?: string;
}

export function ImmerseCard({
  title,
  description,
  logo,
  tags = [],
  tagsLabel = "Focus Areas",
  href,
  className = "",
}: ImmerseCardProps) {
  return (
    <article className={`immerse-card ${className}`.trim()}>
      {logo && <div className="immerse-card__media">{logo}</div>}
      <h3 className="immerse-card__title">
        {href ? (
          <a className="immerse-card__link" href={href}>
            {title}
          </a>
        ) : (
          title
        )}
      </h3>
      <p className="immerse-card__description">{description}</p>
      {tags.length > 0 && (
        <>
          <p className="immerse-card__label">{tagsLabel}</p>
          <ul className="immerse-card__tags">
            {tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </>
      )}
    </article>
  );
}

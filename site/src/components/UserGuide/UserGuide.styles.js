import styled from "styled-components";
import { darkModePalette, lightModePalette } from "@sistent/sistent";

const getPalette = ({ theme }) =>
  (theme?.mode === "light" ? lightModePalette : darkModePalette);

const getLinkColor = ({ theme }) =>
  (theme?.mode === "light" ? "#007a6d" : "#2be3c2");

export const GuideTriggerButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem 0.9rem;
  border-radius: 0.5rem;
  border: 1px solid ${(props) => getPalette(props).border.brand};
  background-color: transparent;
  color: ${({ theme }) => theme.text};
  font-family: "Qanelas Soft", "Open Sans", sans-serif;
  font-size: 0.95rem;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;

  svg {
    width: 1.15rem;
    height: 1.15rem;
    flex-shrink: 0;
  }

  &:hover {
    background-color: rgba(0, 179, 159, 0.14);
    border-color: #00d3a9;
  }

  &:focus-visible {
    outline: 2px solid #00b39f;
    outline-offset: 2px;
  }

  @media screen and (max-width: 500px) {
    padding: 0.45rem 0.65rem;
    font-size: 0.85rem;
  }

  @media screen and (max-width: 400px) {
    padding: 0.45rem;

    .guide-btn-label {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
      border: 0;
    }
  }
`;

export const GuideHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.1rem 1.5rem;
  background: ${(props) => getPalette(props).surface.tint};
  color: #ffffff;
  border-bottom: 1px solid ${(props) => getPalette(props).border.default};

  @media screen and (max-width: 600px) {
    padding: 1rem 1rem;
  }
`;

export const GuideHeaderTitleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
`;

export const GuideTitle = styled.h2`
  margin: 0;
  font-family: "Qanelas Soft", "Open Sans", sans-serif;
  font-size: 1.35rem;
  font-weight: 700;
  line-height: 1.3;
  color: #ffffff;
`;

export const GuideSubtitle = styled.p`
  margin: 0.25rem 0 0;
  font-size: 0.9rem;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.88);
  text-align: left;
`;

export const GuideSection = styled.section`
  margin-bottom: 1.5rem;

  &:last-child {
    margin-bottom: 0;
  }
`;

export const SectionHeading = styled.h3`
  margin: 0 0 0.5rem;
  font-family: "Qanelas Soft", "Open Sans", sans-serif;
  font-size: 1.15rem;
  font-weight: 700;
  color: ${(props) => getPalette(props).text.default};
`;

export const SubHeading = styled.h4`
  margin: 1rem 0 0.45rem;
  font-family: "Qanelas Soft", "Open Sans", sans-serif;
  font-size: 0.98rem;
  font-weight: 600;
  color: ${(props) => getPalette(props).text.default};
`;

export const GuideParagraph = styled.p`
  margin: 0 0 0.65rem;
  font-size: 0.95rem;
  line-height: 1.55;
  color: ${(props) => getPalette(props).text.secondary};
  text-align: left;
`;

export const GuideList = styled.ul`
  margin: 0.4rem 0 0.75rem;
  padding-left: 1.25rem;
  color: ${(props) => getPalette(props).text.secondary};

  li {
    margin-bottom: 0.45rem;
    font-size: 0.93rem;
    line-height: 1.5;
  }

  strong {
    color: ${(props) => getPalette(props).text.default};
  }
`;

export const GuideOrderedList = styled.ol`
  margin: 0.4rem 0 0.75rem;
  padding-left: 1.25rem;
  color: ${(props) => getPalette(props).text.secondary};

  li {
    margin-bottom: 0.75rem;
    font-size: 0.93rem;
    line-height: 1.5;
  }

  strong {
    color: ${(props) => getPalette(props).text.default};
  }
`;

export const ShortcutTable = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin: 0.5rem 0 0.75rem;
`;

export const ShortcutRow = styled.div`
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.65rem;
  padding: 0.6rem 0.75rem;
  border-radius: 0.4rem;
  background-color: ${(props) => getPalette(props).surface.secondary};
  border: 1px solid ${(props) => getPalette(props).border.default};
`;

export const ShortcutKeys = styled.span`
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.3rem;
  min-width: 110px;
  font-size: 0.85rem;
  color: ${(props) => getPalette(props).text.secondary};
`;

export const KeyCap = styled.kbd`
  display: inline-block;
  padding: 0.2rem 0.45rem;
  border-radius: 0.25rem;
  border: 1px solid ${(props) => getPalette(props).border.normal};
  background-color: ${(props) => getPalette(props).surface.primary};
  color: ${(props) => getPalette(props).text.default};
  font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace;
  font-size: 0.78rem;
  font-weight: 600;
  line-height: 1.1;
`;

export const ShortcutDesc = styled.span`
  flex: 1 1 220px;
  font-size: 0.92rem;
  line-height: 1.45;
  color: ${(props) => getPalette(props).text.secondary};
`;

export const CodeBlock = styled.pre`
  margin: 0.5rem 0 0.25rem;
  padding: 0.75rem 0.9rem;
  border-radius: 0.4rem;
  border: 1px solid ${(props) => getPalette(props).border.default};
  background-color: ${(props) => getPalette(props).surface.secondary};
  color: ${(props) => getPalette(props).text.default};
  font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace;
  font-size: 0.82rem;
  line-height: 1.5;
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-word;
`;

export const CalloutBox = styled.div`
  margin-top: 0.65rem;
  padding: 0.75rem 0.9rem;
  border-radius: 0.4rem;
  border-left: 3px solid ${(props) => getPalette(props).border.brand};
  background-color: ${(props) => getPalette(props).surface.secondary};
  color: ${(props) => getPalette(props).text.secondary};
  font-size: 0.9rem;
  line-height: 1.5;

  strong {
    color: ${(props) => getPalette(props).text.default};
  }
`;

export const GuideLink = styled.a`
  color: ${(props) => getLinkColor(props)};
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 2px;

  &:hover {
    opacity: 0.85;
  }

  &:focus-visible {
    outline: 2px solid #00b39f;
    outline-offset: 2px;
    border-radius: 2px;
  }
`;

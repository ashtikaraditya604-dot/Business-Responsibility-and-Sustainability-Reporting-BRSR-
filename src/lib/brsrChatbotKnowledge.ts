
export type BRSRKnowledgeEntry = {
  patterns: string[];
  response: string;
  tags: string[];
  text: string;
};

const brsrChatbotKnowledge: BRSRKnowledgeEntry[] = [
  
  {
    patterns: [
      "what are the sections of brsr",
      "brsr report sections",
      "explain brsr section a b c",
      "what is section a in brsr",
      "what is section b in brsr",
      "what is section c in brsr",
    ],
    response:
      "The BRSR format is commonly organized into three major sections. Section A covers general disclosures about the entity, its operations, employees, products, and other organizational details. Section B covers management and process disclosures, including policies, governance, and oversight. Section C covers principle-wise performance disclosures against the nine NGRBC principles. Use the official format applicable to your reporting year because requirements and formats may be updated.",
    tags: ["sections", "section a", "section b", "section c", "format"],
    text:
      "BRSR format general disclosures management process disclosures principle wise performance section A B C organization policies governance",
  },
  {
    patterns: [
      "what is section a general disclosures",
      "what information goes in section a",
      "general information required for brsr",
      "what company details are needed",
    ],
    response:
      "Section A generally covers the entity's identity and contact details, reporting period and boundary, business activities, products and services, operations, employees and workers, holding and subsidiary information, CSR activities where applicable, transparency, and complaints-related disclosures. Consult the applicable reporting format for the complete field list.",
    tags: ["section a", "general disclosures", "company details", "organization"],
    text:
      "corporate identity number CIN registered office corporate office financial year contact person stock exchanges business activities products services operations employees subsidiaries CSR",
  },
  {
    patterns: [
      "what is section b management and process disclosures",
      "what is management and process disclosure",
      "what policies are needed for brsr",
      "what should management disclose",
    ],
    response:
      "Section B describes how the organization manages responsible business conduct. It generally covers policies and commitments related to the nine principles, governance and oversight, policy approval and review, stakeholder engagement, grievance mechanisms, and relevant management processes. The exact disclosures depend on the applicable BRSR format.",
    tags: ["section b", "management", "policies", "governance"],
    text:
      "management process disclosures policy commitment approval review board governance stakeholder engagement grievance mechanism responsible business conduct",
  },
  {
    patterns: [
      "what is section c principle wise performance",
      "explain principle wise disclosures",
      "what is principle wise performance",
      "what information is in section c",
    ],
    response:
      "Section C contains principle-wise performance disclosures. It explains how the organization performs against the nine NGRBC principles through relevant indicators and supporting information. Disclosures can cover ethics, products, employees, human rights, environmental impact, public policy, communities, and consumers.",
    tags: ["section c", "principle wise", "performance", "disclosures"],
    text:
      "principle wise performance essential indicators leadership indicators NGRBC ESG metrics environment employees communities consumers",
  },
  {
    patterns: [
      "what are the nine principles of ngrbc",
      "list all nine brsr principles",
      "explain all nine principles of responsible business",
      "what does each brsr principle mean",
    ],
    response:
      "The nine NGRBC principles are: 1. Businesses should conduct and govern themselves with integrity and in a manner that is ethical, transparent, and accountable. 2. Businesses should provide goods and services in a manner that is sustainable and safe. 3. Businesses should respect and promote the well-being of all employees, including those in their value chains. 4. Businesses should respect the interests of and be responsive to all stakeholders. 5. Businesses should respect and promote human rights. 6. Businesses should respect and make efforts to protect and restore the environment. 7. Businesses should engage in and be responsible and transparent in influencing public and regulatory policy. 8. Businesses should promote inclusive growth and equitable development. 9. Businesses should engage with and provide value to their consumers in a responsible manner.",
    tags: ["nine principles", "NGRBC", "principles", "responsible business"],
    text:
      "principle 1 ethics integrity transparency accountability principle 2 sustainable safe goods services principle 3 employee wellbeing principle 4 stakeholders principle 5 human rights principle 6 environment principle 7 public policy principle 8 inclusive growth principle 9 consumers",
  },
  {
    patterns: [
      "explain principle 1",
      "what is brsr principle one",
      "what is ethical business conduct",
      "what does integrity and transparency mean in brsr",
    ],
    response:
      "Principle 1 focuses on ethical, transparent, and accountable business conduct. Relevant topics include business ethics, anti-corruption measures, conflicts of interest, responsible governance, whistle-blower mechanisms, and action taken on relevant complaints or violations. Report actual policies, processes, and results supported by evidence.",
    tags: ["principle 1", "ethics", "integrity", "transparency", "anti-corruption"],
    text:
      "ethical business conduct governance accountability corruption bribery conflicts of interest whistleblower code of conduct ethics complaints",
  },
  {
    patterns: [
      "explain principle 2",
      "what is brsr principle two",
      "what are sustainable products",
      "how does brsr cover product safety",
    ],
    response:
      "Principle 2 focuses on providing goods and services sustainably and safely. Relevant topics may include product lifecycle impacts, resource efficiency, product quality and safety, sustainable design, responsible sourcing, packaging, waste, and end-of-life management.",
    tags: ["principle 2", "products", "safety", "sustainable products"],
    text:
      "sustainable safe goods services product lifecycle assessment product safety product quality sustainable design resource efficiency packaging waste sourcing",
  },
  {
    patterns: [
      "explain principle 3",
      "what is brsr principle three",
      "what employee information is needed for brsr",
      "what is employee wellbeing",
    ],
    response:
      "Principle 3 focuses on respecting and promoting the well-being of employees and workers, including relevant value-chain workers. Depending on the applicable indicators, disclosures may include workforce composition, permanent and other workers, gender representation, accessibility, wages, benefits, health and safety, training, parental benefits, and grievance information.",
    tags: ["principle 3", "employees", "workers", "wellbeing", "health and safety"],
    text:
      "employee workers workforce gender diversity wages benefits training occupational health safety workplace wellbeing social security parental benefits",
  },
  {
    patterns: [
      "explain principle 4",
      "what is brsr principle four",
      "who are stakeholders",
      "how should a company engage stakeholders",
    ],
    response:
      "Principle 4 focuses on respecting stakeholder interests and responding to stakeholder concerns. Stakeholders may include employees, investors, customers, suppliers, communities, regulators, and other affected groups. Organizations should identify relevant stakeholders, understand their concerns, and describe engagement and grievance processes.",
    tags: ["principle 4", "stakeholders", "engagement", "grievances"],
    text:
      "stakeholder identification engagement investors suppliers employees customers communities regulators affected groups concerns grievance redressal",
  },
  {
    patterns: [
      "explain principle 5",
      "what is brsr principle five",
      "what are human rights disclosures",
      "how does brsr cover human rights",
    ],
    response:
      "Principle 5 focuses on respecting and promoting human rights. Relevant topics can include human-rights policies, due diligence, identification of risks, employee and worker awareness, grievance mechanisms, discrimination, forced or child labour risks, and remediation of identified issues.",
    tags: ["principle 5", "human rights", "due diligence", "discrimination"],
    text:
      "human rights policies due diligence forced labour child labour discrimination grievance mechanism remediation awareness risks",
  },
  {
    patterns: [
      "explain principle 6",
      "what is brsr principle six",
      "what environmental data is required",
      "what environmental information should be reported",
    ],
    response:
      "Principle 6 focuses on environmental protection and restoration. Relevant topics may include energy consumption, renewable energy, water withdrawal and consumption, greenhouse-gas emissions, air emissions, waste generation and disposal, biodiversity, environmental compliance, and resource efficiency. Use the definitions, units, and boundaries required by the applicable reporting format.",
    tags: ["principle 6", "environment", "energy", "water", "emissions", "waste"],
    text:
      "environmental protection restoration energy renewable energy water consumption withdrawal greenhouse gas GHG emissions air pollution waste biodiversity compliance",
  },
  {
    patterns: [
      "explain principle 7",
      "what is brsr principle seven",
      "what is responsible public policy engagement",
      "what political contributions should be disclosed",
    ],
    response:
      "Principle 7 concerns responsible and transparent engagement with public and regulatory policy. Relevant disclosures may cover policy advocacy, participation in industry associations, representations to public bodies, and applicable political contributions. Report according to the prescribed questions and applicable laws.",
    tags: ["principle 7", "public policy", "advocacy", "industry associations"],
    text:
      "responsible public policy regulatory policy advocacy industry associations lobbying representations political contributions transparency",
  },
  {
    patterns: [
      "explain principle 8",
      "what is brsr principle eight",
      "what is inclusive growth",
      "how does brsr cover communities",
    ],
    response:
      "Principle 8 focuses on inclusive growth and equitable development. Relevant topics may include social-impact assessments, rehabilitation and resettlement where applicable, community development, local employment, economic opportunities, and initiatives affecting vulnerable or marginalized groups.",
    tags: ["principle 8", "inclusive growth", "communities", "social impact"],
    text:
      "inclusive growth equitable development communities social impact assessment rehabilitation resettlement vulnerable marginalized groups local employment community development",
  },
  {
    patterns: [
      "explain principle 9",
      "what is brsr principle nine",
      "what consumer information is required",
      "how does brsr cover customer complaints",
    ],
    response:
      "Principle 9 focuses on responsible engagement with consumers and providing value. Relevant topics can include product information, consumer education, product safety, data privacy, responsible marketing, accessibility, and complaints received and resolved. Report only information relevant to the applicable indicators and reporting boundary.",
    tags: ["principle 9", "consumers", "customers", "privacy", "complaints"],
    text:
      "consumer value customer complaints product information consumer education safety data privacy responsible marketing accessibility complaint resolution",
  },
  {
    patterns: [
      "what are essential indicators",
      "what does essential indicator mean",
      "are essential indicators mandatory",
      "essential vs leadership indicators",
    ],
    response:
      "In the original BRSR framework, essential indicators were designated for mandatory reporting, while leadership indicators were voluntary. Always check the latest SEBI requirements and the reporting year before deciding which disclosures are mandatory for a particular entity.",
    tags: ["essential indicators", "leadership indicators", "mandatory", "voluntary"],
    text:
      "essential indicators mandatory reporting leadership indicators voluntary disclosures applicability latest SEBI rules reporting year",
  },
  {
    patterns: [
      "what is brsr core",
      "explain brsr core",
      "difference between brsr and brsr core",
      "is brsr core the full brsr report",
    ],
    response:
      "BRSR Core is a selected subset of key performance indicators and metrics drawn from the broader BRSR framework, organized around ESG attributes. It is not simply another name for the complete BRSR report. Applicable assessment or assurance and value-chain requirements depend on the current SEBI framework and the entity's circumstances.",
    tags: ["BRSR Core", "KPIs", "metrics", "assessment", "assurance"],
    text:
      "BRSR Core subset key performance indicators KPIs ESG attributes assessment assurance value chain full report",
  },
  {
    patterns: [
      "what is value chain reporting",
      "what are upstream and downstream partners",
      "what is upstream value chain",
      "what is downstream value chain",
    ],
    response:
      "A value chain includes relevant business partners involved upstream and downstream of an organization. Upstream partners may include suppliers and providers of inputs; downstream partners may include distributors, retailers, and other partners closer to customers. The scope and applicability of BRSR Core value-chain disclosures must be checked against the current SEBI requirements.",
    tags: ["value chain", "upstream", "downstream", "suppliers"],
    text:
      "value chain upstream suppliers procurement inputs downstream distributors retailers customers ESG disclosures purchases sales applicability",
  },
  {
    patterns: [
      "what is scope 1 emissions",
      "define scope one emissions",
      "what are direct emissions",
      "examples of scope 1 emissions",
    ],
    response:
      "Scope 1 emissions are direct greenhouse-gas emissions from sources owned or controlled by an organization. Examples can include fuel burned in company-owned boilers, furnaces, or vehicles, and emissions from certain industrial processes or refrigerant leaks. The calculation should follow a recognized method and clearly stated organizational boundaries.",
    tags: ["scope 1", "direct emissions", "GHG", "carbon"],
    text:
      "scope 1 direct greenhouse gas emissions owned controlled sources fuel combustion boilers furnaces company vehicles industrial processes refrigerant leaks",
  },
  {
    patterns: [
      "what is scope 2 emissions",
      "define scope two emissions",
      "what are indirect energy emissions",
      "examples of scope 2 emissions",
    ],
    response:
      "Scope 2 emissions are indirect greenhouse-gas emissions associated with the generation of purchased or acquired electricity, steam, heating, or cooling consumed by an organization. Keep consumption records, document emission factors, and apply a consistent calculation method.",
    tags: ["scope 2", "indirect emissions", "electricity", "energy"],
    text:
      "scope 2 indirect greenhouse gas emissions purchased acquired electricity steam heating cooling consumption emission factors",
  },
  {
    patterns: [
      "what is scope 3 emissions",
      "define scope three emissions",
      "what are value chain emissions",
      "how are scope 3 emissions different",
    ],
    response:
      "Scope 3 emissions are other indirect emissions across an organization's value chain that are not included in Scope 2. Depending on the business, they may include purchased goods, transportation, business travel, waste, product use, and other upstream or downstream activities. The required reporting scope depends on the applicable standard and disclosure requirements.",
    tags: ["scope 3", "value chain emissions", "indirect emissions"],
    text:
      "scope 3 other indirect emissions value chain purchased goods transport business travel waste product use upstream downstream",
  },
  {
    patterns: [
      "what is carbon intensity",
      "what is emission intensity",
      "how do you calculate emissions intensity",
      "what is an intensity ratio",
    ],
    response:
      "Emissions intensity expresses emissions relative to a business measure, such as revenue, production, or another relevant denominator. A basic example is emissions divided by the selected denominator. Always specify the numerator, denominator, units, organizational boundary, and methodology; use the exact ratio required by the applicable disclosure.",
    tags: ["carbon intensity", "emissions intensity", "ratio", "calculation"],
    text:
      "emissions intensity carbon intensity ratio emissions divided by revenue production denominator units methodology boundary",
  },
  {
    patterns: [
      "what environmental documents should i collect",
      "what evidence is needed for emissions",
      "documents for environmental disclosures",
      "what evidence supports energy and water data",
    ],
    response:
      "Potential supporting evidence includes electricity bills, energy invoices, fuel purchase and consumption logs, meter readings, water bills, waste manifests, vendor certificates, emissions calculation worksheets, laboratory reports, and relevant permits or compliance records. The appropriate evidence depends on the disclosure. Store the source, reporting period, units, calculation method, and reviewer information where applicable.",
    tags: ["environmental evidence", "documents", "emissions", "energy", "water"],
    text:
      "supporting evidence electricity bills fuel logs meter readings water bills waste manifests vendor certificates calculation worksheets laboratory reports permits",
  },
  {
    patterns: [
      "what social data is required for brsr",
      "what employee data should be collected",
      "what workforce information is needed",
      "what are social disclosures",
    ],
    response:
      "Depending on the applicable indicators, social disclosures may involve workforce composition, employee and worker categories, gender representation, wages and benefits, training, occupational health and safety, parental benefits, accessibility, human rights, grievances, community impacts, and consumer complaints. Collect only necessary information and protect personal and confidential data.",
    tags: ["social data", "employees", "workforce", "human rights", "safety"],
    text:
      "social disclosures workforce composition gender representation wages benefits training occupational health safety accessibility human rights grievances community consumer data privacy",
  },
  {
    patterns: [
      "what governance data is required for brsr",
      "what are governance disclosures",
      "what should a company report about ethics",
      "what information about the board is needed",
    ],
    response:
      "Relevant governance disclosures may cover board oversight, responsibility for sustainability matters, policies and codes of conduct, ethics and anti-corruption measures, conflicts of interest, whistle-blower systems, complaints, regulatory matters, and responsible public-policy engagement. Follow the specific questions and definitions in the applicable reporting format.",
    tags: ["governance", "board", "ethics", "compliance"],
    text:
      "governance board oversight sustainability responsibilities ethics anti corruption conflicts whistleblower complaints regulatory compliance public policy",
  },
  {
    patterns: [
      "what is reporting boundary",
      "standalone vs consolidated reporting",
      "what does reporting boundary mean",
      "which entities should be included in the report",
    ],
    response:
      "The reporting boundary identifies which entity, operations, or group entities are covered by the disclosures. Standalone reporting generally relates to the reporting entity itself, while consolidated reporting covers the relevant consolidated group. The chosen boundary should be consistent with the applicable instructions and clearly disclosed.",
    tags: ["reporting boundary", "standalone", "consolidated", "scope"],
    text:
      "reporting boundary entity operations standalone consolidated group subsidiaries inclusion scope reporting period",
  },
  {
    patterns: [
      "what reporting period should i select",
      "what is the brsr financial year",
      "which financial year does brsr cover",
      "can i report calendar year data",
    ],
    response:
      "BRSR reporting is generally linked to the relevant financial year and annual-reporting cycle. Use the reporting period required by the applicable format and your organization's reporting obligations. Ensure the period is consistent across disclosures, evidence, and calculations, and explain any permitted differences in boundaries or periods.",
    tags: ["reporting period", "financial year", "annual report"],
    text:
      "financial year reporting period annual reporting cycle reporting boundary consistency evidence calculations",
  },
  {
    patterns: [
      "what if data is not available",
      "what should i enter if information is missing",
      "can i leave a brsr field blank",
      "what if a disclosure is not applicable",
    ],
    response:
      "Do not invent missing data. Check the field instructions and determine whether the information is unavailable, not applicable, or still needs to be collected. Provide an explanation where the applicable format requires one, document the reason and any estimation method, and obtain the appropriate internal review before finalizing the disclosure.",
    tags: ["missing data", "not applicable", "validation", "disclosure"],
    text:
      "missing unavailable data not applicable explanation estimate methodology document reason review validation no invented data",
  },
  {
    patterns: [
      "how do i verify brsr data",
      "how to validate disclosures",
      "how can i improve data accuracy",
      "how do i check my brsr report before submission",
    ],
    response:
      "Validate each disclosure against its source documents, reporting period, organizational boundary, unit, and calculation method. Check totals and formulas, remove duplicates, explain estimates and restatements where applicable, compare related disclosures for consistency, and have the relevant data owner or reviewer approve the information before submission.",
    tags: ["validation", "data quality", "review", "accuracy"],
    text:
      "validate disclosures source documents reporting period boundary units calculations totals duplicates estimates restatements consistency data owner review approval",
  },
  {
    patterns: [
      "who is responsible for preparing brsr",
      "who should fill the brsr report",
      "which department handles sustainability data",
      "who should review brsr information",
    ],
    response:
      "BRSR preparation usually requires coordination across multiple functions. Sustainability or ESG teams may coordinate the report, while finance, HR, operations, procurement, legal, compliance, health and safety, and other departments provide data relevant to their responsibilities. Assign data owners and reviewers based on your organization's structure.",
    tags: ["responsibility", "departments", "data owners", "review"],
    text:
      "BRSR preparation ESG sustainability finance HR operations procurement legal compliance health safety data owners reviewers",
  },
  {
    patterns: [
      "what evidence should i upload",
      "how do i attach evidence",
      "why is evidence important",
      "what is supporting evidence in the application",
    ],
    response:
      "Supporting evidence helps substantiate the information entered in a disclosure. Upload relevant source documents permitted by your organization's process, ensure they match the reporting period and reported values, and avoid including unnecessary personal or confidential information. The available upload steps depend on the application screen and your assigned permissions.",
    tags: ["evidence", "upload", "documents", "application"],
    text:
      "supporting evidence upload documents disclosure source records reporting period permissions confidentiality application",
  },
  {
    patterns: [
      "how do i create a brsr report in this app",
      "how do i start a new report in the application",
      "how to use the brsr application",
      "how do i fill the forms",
    ],
    response:
      "Open the Create BRSR Report page, select the appropriate reporting period, and follow the sections available in your account. Complete the required information, attach relevant evidence where supported, review the entered data, and follow the application's completion or submission workflow. Exact options can vary according to your role and the features enabled for your organization.",
    tags: ["application", "create report", "forms", "workflow"],
    text:
      "BRSR application create report select reporting period fill forms required information attach evidence review complete submit role permissions",
  },
  {
    patterns: [
      "why can i not access a form",
      "why is a form locked",
      "why can i not open the next section",
      "how do i unlock a form",
    ],
    response:
      "A form may be unavailable because an earlier step has not been completed, your account lacks the required permission, the report is in a different workflow state, or the feature is not enabled for your role. Complete the required preceding steps and check your access. If the issue continues, contact your application administrator.",
    tags: ["locked form", "access", "permissions", "workflow"],
    text:
      "form locked unavailable access permission earlier step incomplete workflow state role administrator",
  },
  {
    patterns: [
      "why is my report not saving",
      "my report data is not saved",
      "why did my changes disappear",
      "how do i fix a save error",
    ],
    response:
      "If a report is not saving, check your internet connection, required fields, validation messages, and whether your session is still active. Wait for any save indicator to finish before navigating away. If the problem persists, record the error message and contact your application administrator; do not assume the data was saved successfully.",
    tags: ["save error", "troubleshooting", "validation", "application"],
    text:
      "report not saving changes disappear internet connection required fields validation session save indicator error administrator",
  },
  {
    patterns: [
      "what is greenwashing",
      "what is greenwashing in sustainability reporting",
      "how can a company avoid greenwashing",
    ],
    response:
      "Greenwashing is presenting an organization's environmental or sustainability performance in a misleading, exaggerated, or unsupported way. To reduce this risk, use traceable evidence, explain methodologies and boundaries, disclose material limitations, avoid unsupported claims, and ensure reported statements are consistent with the underlying data.",
    tags: ["greenwashing", "transparency", "evidence", "data integrity"],
    text:
      "greenwashing misleading exaggerated unsupported environmental claims traceable evidence methodologies boundaries limitations consistency",
  },
  {
    patterns: [
      "what is sustainability assurance",
      "what is assessment in brsr core",
      "who can assess brsr core",
      "does brsr core require assurance",
    ],
    response:
      "Assessment or assurance provides additional confidence in specified sustainability information, depending on the applicable framework and requirements. The scope, level, provider eligibility, independence, and applicability must be checked against the current SEBI rules and relevant reporting year. Do not assume every disclosure or every entity has identical requirements.",
    tags: ["assessment", "assurance", "BRSR Core", "verification"],
    text:
      "sustainability assessment assurance provider independence scope level applicability reporting year SEBI BRSR Core",
  },
  {
    patterns: [
      "can brsr use gri reporting",
      "can i use an existing sustainability report",
      "can disclosures be cross referenced",
      "do i need to prepare everything again",
    ],
    response:
      "Existing sustainability reports and recognized reporting frameworks may help support BRSR preparation. The original SEBI BRSR guidance allows relevant disclosures under other frameworks to be cross-referenced where appropriate. Check that the information matches the required BRSR question, reporting period, boundary, units, and scope, and provide any information that is still missing.",
    tags: ["GRI", "cross-reference", "existing reports", "reporting frameworks"],
    text:
      "GRI sustainability reports cross reference disclosures frameworks reporting period boundary units scope missing information",
  },
  {
    patterns: [
      "why is brsr important",
      "what are the benefits of brsr",
      "how does brsr help investors",
      "why do companies report sustainability",
    ],
    response:
      "BRSR promotes more structured disclosure of environmental, social, and governance performance. It can help stakeholders understand sustainability risks, impacts, governance practices, and progress over time, and can improve comparability when organizations apply consistent definitions and methods.",
    tags: ["importance", "benefits", "investors", "transparency"],
    text:
      "BRSR benefits transparency investors stakeholders ESG risks impacts governance comparability consistent definitions sustainability performance",
  },
  {
    patterns: [
      "is brsr the same as esg",
      "difference between esg and brsr",
      "brsr vs esg",
      "is esg reporting and brsr reporting identical",
    ],
    response:
      "ESG refers to environmental, social, and governance topics used to evaluate an organization's impacts, practices, and risks. BRSR is a specific Indian reporting framework for eligible listed entities, with prescribed disclosures linked to responsible business conduct. ESG is a broad concept; BRSR is one reporting framework for disclosing relevant ESG information.",
    tags: ["ESG", "BRSR", "difference", "framework"],
    text:
      "ESG broad environmental social governance concept BRSR Indian reporting framework eligible listed entities prescribed disclosures",
  },
  {
    patterns: [
      "what is the difference between brsr and brR",
      "what is business responsibility report",
      "brsr vs brr",
      "what replaced brr",
    ],
    response:
      "BRSR succeeded the earlier Business Responsibility Report (BRR) framework for the entities and periods covered by the applicable SEBI requirements. BRSR provides a more detailed and standardized approach to environmental, social, and governance disclosures. Check the reporting year and current rules to determine the applicable format.",
    tags: ["BRR", "BRSR", "history", "reporting format"],
    text:
      "Business Responsibility Report BRR replaced by BRSR historical framework standardized ESG disclosures applicability reporting year",
  },
  {
    patterns: [
      "can the chatbot tell me my company's actual emissions",
      "what are my organization's brsr values",
      "show my company's actual sustainability data",
      "can you retrieve my report data",
    ],
    response:
      "I can explain BRSR concepts and help you understand what information is generally required, but I cannot confirm your organization's actual emissions, workforce figures, evidence, or report status unless that information is available through an authorized application feature. Use your organization's verified records and the report data displayed in the application.",
    tags: ["organization data", "actual values", "emissions", "limitations"],
    text:
      "actual organization values emissions workforce figures evidence report status verified records authorized application feature",
  },
  {
    patterns: [
      "what if i do not know the answer",
      "i need help with a question not listed",
      "the chatbot did not answer my question",
      "how do i ask a better question",
    ],
    response:
      "Try asking one specific question and include the relevant topic, such as a BRSR section, principle, indicator, reporting period, or application screen. If your question is about a specific disclosure, include its name or wording. If the answer is still unavailable, contact your reporting administrator or consult the applicable SEBI guidance.",
    tags: ["help", "unanswered question", "chatbot", "support"],
    text:
      "unanswered question ask specific topic section principle indicator reporting period application screen disclosure administrator SEBI guidance",
  },

  
  {
    patterns: [
      "what is brsr",
      "what is the full form of brsr",
      "full form of brsr",
      "full form brsr",
      "what does brsr stand for",
      "define brsr",
      "explain brsr",
      "tell me about brsr",
      "brsr meaning",
      "what is business responsibility and sustainability reporting",
    ],
    response:
      "BRSR stands for Business Responsibility and Sustainability Reporting. It is an Indian reporting framework associated with SEBI requirements for eligible listed entities to disclose information about their environmental, social, and governance (ESG) performance and responsible business practices. The applicable requirements depend on the reporting year and the entity's circumstances.",
    tags: ["BRSR", "full form", "definition", "meaning", "ESG"],
    text:
      "BRSR means Business Responsibility and Sustainability Reporting. It is a reporting framework for environmental social governance performance and responsible business conduct.",
  },
  {
    patterns: [
      "how do i use this application",
      "how do i navigate the brsr application",
      "where should i start",
      "how do i get started",
      "how do i create a brsr report",
      "how do i start filling the report",
      "how do i fill the forms",
      "how do i use this app",
      "how does this application work",
    ],
    response:
      "Sign in and open the BRSR report or reporting area available to your account. Select the appropriate organization and reporting period if those options are available. Complete the sections shown in the application, save your information, attach supporting evidence where required, and review the report before completing the workflow. Available actions depend on your role and organization permissions.",
    tags: ["application", "navigation", "getting started", "report", "forms"],
    text:
      "use navigate explore application start create report reporting period sections forms save evidence review workflow",
  },
  {
    patterns: [
      "how do i save my progress",
      "how do i save a form",
      "can i save and continue later",
      "will my changes be saved",
      "how do i continue my report later",
      "why is my report not saving",
      "how do i save my report",
    ],
    response:
      "Use the Save action available on the form and wait for the application to confirm that the save has completed before navigating away. If a validation message appears, resolve it and try again. If saving still fails, check your connection and session, note the error message, and contact your application administrator.",
    tags: ["save", "progress", "forms", "validation", "troubleshooting"],
    text:
      "save progress form changes continue later save confirmation validation error internet session",
  },
  {
    patterns: [
      "how do i edit a saved answer",
      "how do i update report information",
      "how do i correct a mistake",
      "can i change my report data",
      "how do i edit a form",
      "can i update my answers",
    ],
    response:
      "Open the relevant report section and look for its edit or update action. Whether a response can be changed depends on the report's workflow status and your permissions. If editing is unavailable, contact your application administrator.",
    tags: ["edit", "update", "correct", "permissions", "workflow"],
    text:
      "edit update saved answer response correct mistake form report workflow status permissions",
  },
  {
    patterns: [
      "what documents do i need for brsr",
      "what documents should i prepare",
      "what data should i collect before starting",
      "what records are required for brsr",
      "what evidence should i collect",
      "which supporting documents are needed",
      "what information do i need before filling brsr",
    ],
    response:
      "Depending on the applicable disclosures, you may need company information, governance policies, workforce records, energy and water bills, fuel records, emissions calculations, waste records, health and safety information, human-rights records, grievance information, and consumer or community-related data. Match each record to the relevant disclosure and reporting period. Exact requirements depend on your organization and reporting year.",
    tags: ["documents", "records", "evidence", "data collection", "preparation"],
    text:
      "documents records policies workforce energy water fuel emissions waste health safety human rights complaints community evidence reporting period",
  },
  {
    patterns: [
      "what is supporting evidence",
      "why do i need to upload evidence",
      "what file should i attach",
      "how do i attach evidence",
      "why is evidence important",
      "what is the purpose of evidence",
    ],
    response:
      "Supporting evidence is a source record used to substantiate a reported value or statement. Choose evidence that matches the disclosure, organization, and reporting period. Keep units and calculations traceable, and avoid uploading unnecessary personal or confidential information.",
    tags: ["evidence", "attachments", "documents", "disclosure", "upload"],
    text:
      "supporting evidence source record upload attach disclosure reported value organization period units calculations confidentiality",
  },
  {
    patterns: [
      "what is esg",
      "what does esg stand for",
      "what is environmental social and governance",
      "how is esg related to brsr",
      "is brsr the same as esg",
      "what is the difference between esg and brsr",
    ],
    response:
      "ESG stands for Environmental, Social, and Governance. It is a broad way to describe an organization's environmental impacts, treatment of people and communities, and governance practices. BRSR is a specific Indian reporting framework associated with disclosures on responsible business conduct and relevant ESG topics.",
    tags: ["ESG", "environmental", "social", "governance", "BRSR"],
    text:
      "ESG environmental social governance sustainability risks impacts business conduct BRSR reporting framework",
  },
  {
    patterns: [
      "what is ngrbc",
      "what does ngrbc stand for",
      "what are the national guidelines for responsible business conduct",
      "how are ngrbc principles related to brsr",
    ],
    response:
      "NGRBC stands for the National Guidelines on Responsible Business Conduct. Its nine principles cover ethical business conduct, sustainable products and services, employee well-being, stakeholder interests, human rights, environmental protection, responsible public policy, inclusive growth, and consumer responsibility. BRSR disclosures are aligned with these principles.",
    tags: ["NGRBC", "nine principles", "responsible business", "BRSR"],
    text:
      "National Guidelines Responsible Business Conduct nine principles ethics products workers stakeholders human rights environment public policy inclusive growth consumers",
  },
  {
    patterns: [
      "what is a disclosure",
      "what does disclosure mean in brsr",
      "what information is this field asking for",
      "how do i answer a disclosure",
      "what should i enter in this field",
      "what does this question mean",
    ],
    response:
      "A disclosure is a reporting question or requirement asking an organization to provide specified information. Read the field instructions, use the correct reporting period and units, and support your answer with records where appropriate. Do not guess or invent values. Follow the instructions for information that is unavailable or not applicable.",
    tags: ["disclosure", "form fields", "reporting", "instructions"],
    text:
      "disclosure question reporting requirement field instructions reporting period units evidence unavailable not applicable no invented values",
  },
  {
    patterns: [
      "what are essential indicators",
      "what are leadership indicators",
      "what is the difference between essential and leadership indicators",
      "are leadership indicators voluntary",
      "which indicators do i need to complete",
    ],
    response:
      "In the original BRSR framework, essential indicators were designated for mandatory reporting, while leadership indicators were voluntary. Requirements and applicability depend on the reporting year and entity. Check the latest applicable SEBI requirements and the instructions for your report before deciding which indicators must be completed.",
    tags: ["essential indicators", "leadership indicators", "mandatory", "voluntary"],
    text:
      "essential indicators leadership indicators mandatory voluntary applicability reporting year SEBI requirements",
  },
  {
    patterns: [
      "what are scope 1 2 and 3 emissions",
      "explain scope 1 scope 2 scope 3",
      "difference between scope 1 and scope 2 emissions",
      "what is the difference between direct and indirect emissions",
      "what are direct emissions",
      "what are indirect emissions",
    ],
    response:
      "Scope 1 emissions are direct emissions from sources owned or controlled by an organization. Scope 2 emissions are indirect emissions associated with purchased or acquired electricity, steam, heating, or cooling. Scope 3 covers other indirect emissions across the value chain. Use the applicable reporting requirements and a recognized calculation methodology.",
    tags: ["Scope 1", "Scope 2", "Scope 3", "emissions", "direct", "indirect"],
    text:
      "scope one direct emissions scope two purchased electricity heating cooling scope three value chain indirect greenhouse gas",
  },
  {
    patterns: [
      "how do i calculate emissions",
      "how are greenhouse gas emissions calculated",
      "what is an emission factor",
      "how do i calculate carbon emissions from electricity",
    ],
    response:
      "Emissions are commonly estimated by multiplying activity data by an appropriate emission factor, then applying any required unit conversions and methodology-specific adjustments. For example, electricity consumption may be multiplied by an appropriate grid emission factor. Retain the source of the factor, the calculation method, units, and supporting records.",
    tags: ["emissions calculation", "emission factor", "electricity", "GHG"],
    text:
      "activity data multiplied by emission factor unit conversion greenhouse gas emissions electricity grid factor methodology evidence",
  },
  {
    patterns: [
      "what is carbon footprint",
      "what are greenhouse gas emissions",
      "what does ghg mean",
      "what is a greenhouse gas",
    ],
    response:
      "A carbon footprint estimates greenhouse-gas emissions associated with an organization, activity, product, or service within a defined boundary. Greenhouse gases include carbon dioxide and methane. Results depend on the boundary, activity data, emission factors, gases covered, and calculation method.",
    tags: ["carbon footprint", "GHG", "greenhouse gases", "emissions"],
    text:
      "carbon footprint greenhouse gas GHG carbon dioxide methane organization activity product boundary activity data emission factors",
  },
  {
    patterns: [
      "what environmental information should i collect",
      "what energy and water data is needed",
      "how should i report waste",
      "what are environmental indicators",
    ],
    response:
      "Depending on the applicable indicators, environmental information may include energy and fuel use, renewable energy, water withdrawal and consumption, greenhouse-gas emissions, other air emissions, waste generation and disposal, biodiversity impacts, and environmental compliance records. Follow the applicable definitions and units and retain supporting evidence.",
    tags: ["environment", "energy", "water", "waste", "environmental indicators"],
    text:
      "environmental indicators energy fuel renewable energy water withdrawal consumption greenhouse gas air emissions waste biodiversity compliance",
  },
  {
    patterns: [
      "what employee information should i collect",
      "what workforce data is needed",
      "what social indicators are in brsr",
      "what hr data is required for brsr",
    ],
    response:
      "Depending on the relevant indicators, workforce information may include employee and worker categories, gender representation, wages and benefits, training, health and safety, parental benefits, accessibility, social security, and grievance information. Use the applicable definitions and reporting boundary, and protect personal information.",
    tags: ["employees", "workers", "HR", "social indicators", "workforce"],
    text:
      "employee worker categories gender wages benefits training health safety parental benefits accessibility social security grievances HR",
  },
  {
    patterns: [
      "what is a grievance mechanism",
      "how should complaints be reported in brsr",
      "what complaints data should be collected",
      "how do i report stakeholder grievances",
    ],
    response:
      "A grievance mechanism is a process for receiving, assessing, and addressing concerns raised by employees, workers, customers, communities, or other stakeholders. Relevant disclosures may ask about complaints received and resolved. Keep records accurate, protect confidentiality, and follow the applicable reporting instructions.",
    tags: ["grievances", "complaints", "stakeholders", "resolution"],
    text:
      "grievance mechanism receive assess address concerns employees workers customers communities complaints received resolved confidentiality",
  },
  {
    patterns: [
      "why is my form locked",
      "why can't i open the next form",
      "how do i unlock the next section",
      "why can i not access a section",
      "why is the next step disabled",
    ],
    response:
      "A form may be locked because an earlier step is incomplete, your account lacks the required permission, the report is in a different workflow state, or the feature is not enabled for your role. Check the progress overview and complete any required preceding steps. If the issue continues, contact your application administrator.",
    tags: ["locked form", "access", "permissions", "progress", "workflow"],
    text:
      "form locked inaccessible earlier step incomplete progress overview permissions workflow role administrator",
  },
  {
    patterns: [
      "why can't i upload a file",
      "why is my evidence upload failing",
      "what file types can i upload",
      "why is my attachment not saving",
    ],
    response:
      "If an evidence upload fails, check the file type and size limits shown by the application, your connection, and whether you have permission to upload evidence. Try again and wait for a success confirmation. If it still fails, note the error message and contact your application administrator. Available file types and limits depend on the application configuration.",
    tags: ["upload", "evidence", "attachments", "file size", "troubleshooting"],
    text:
      "file upload evidence attachment allowed file types size limit connection permissions success confirmation error",
  },
  {
    patterns: [
      "why am i getting permission denied",
      "why can't i access this page",
      "why can't i see my organization",
      "how do i get access to a report",
    ],
    response:
      "Access may depend on your sign-in status, assigned role, organization membership, and report permissions. Confirm that you are using the correct account and organization. If you still cannot access the page or report, ask your application administrator to review your permissions.",
    tags: ["permission denied", "access", "organization", "account", "role"],
    text:
      "permission denied access page organization membership sign in account assigned role report permissions administrator",
  },
  {
    patterns: [
      "why is my report data missing",
      "why is my report blank",
      "why can't i see saved data",
      "my report is not showing the information i entered",
    ],
    response:
      "Confirm that you selected the correct organization, report, and reporting period. Check whether the information was saved successfully and whether the relevant form has finished loading. If the data is still missing, avoid entering duplicate values and contact your application administrator with the affected section and any error message.",
    tags: ["missing data", "blank report", "saved data", "troubleshooting"],
    text:
      "missing data blank report correct organization reporting period saved successfully loading duplicate values error",
  },
  {
    patterns: [
      "how do i contact support",
      "who should i contact for help",
      "i found a bug in the application",
      "how do i report an application problem",
    ],
    response:
      "If you encounter an application problem, note the page or form, what you were trying to do, when it occurred, and any error message. Contact your organization's BRSR application administrator or the support channel provided by your organization. Avoid sharing passwords or sensitive personal information in a support request.",
    tags: ["support", "bug", "application issue", "administrator"],
    text:
      "contact support report bug page form error message time administrator support channel no passwords",
  },
];

export default brsrChatbotKnowledge;

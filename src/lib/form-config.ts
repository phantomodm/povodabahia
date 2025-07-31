/**
 * @fileOverview This file contains the TypeScript types and JSON definitions
 * for all dynamically generated forms in the application. These JSON objects
 * are intended to be stored in Firebase Remote Config to allow for dynamic

 * form rendering and A/B testing without requiring a new app deployment.
 */

//==============================================================================
// TYPE DEFINITIONS
//==============================================================================

/**
 * Defines the structure for asynchronous validation.
 */
export type FormFieldValidationAsync = {
  /** The name of a function in the asyncFunctionRegistry. */
  async: string;
  /** Debounce time in milliseconds for the async validation. */
  debounce?: number;
};

/**
 * Defines the structure for a component-based validation visualizer.
 */
export type FormFieldValidationComponent = {
  /** The name of a component in the validationComponentRegistry. */
  component: string;
};

/**
 * Defines a single option for select, radio, or checkbox groups.
 */
export type FormFieldOption = {
  label: string;
  value: string;
};

/**
 * Defines a single field within a form.
 */
export type FormField = {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'number' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'date' | 'photo' | 'typeahead';
  placeholder?: string;
  required?: boolean;
  options?: FormFieldOption[];
  validation?: FormFieldValidationAsync | FormFieldValidationComponent;
};

/**
 * Defines the structure for a complete form configuration.
 */
export type FormConfig = {
  fields: FormField[];
};


//==============================================================================
// JSON FORM DEFINITIONS
//==============================================================================

/**
 * Login Form Configuration (`src/components/Auth.tsx`)
 * For the user email/password login flow.
 */
export const loginFormConfig: FormConfig = {
  "fields": [
    {
      "name": "email",
      "label": "Email",
      "type": "email",
      "placeholder": "seu@email.com",
      "required": true
    },
    {
      "name": "password",
      "label": "Senha",
      "type": "password",
      "placeholder": "Sua senha",
      "required": true
    }
  ]
};

/**
 * Sign Up Form Configuration (`src/components/Auth.tsx`)
 * For the user email/password registration flow.
 */
export const signUpFormConfig: FormConfig = {
  "fields": [
    {
      "name": "email",
      "label": "Email",
      "type": "email",
      "placeholder": "seu@email.com",
      "required": true
    },
    {
      "name": "password",
      "label": "Senha",
      "type": "password",
      "placeholder": "Crie uma senha forte",
      "required": true,
      "validation": {
        "component": "PasswordStrength"
      }
    }
  ]
};

/**
 * Phone Number Input Form (`src/components/Auth.tsx`)
 * For the first step of phone authentication.
 */
export const phoneInputFormConfig: FormConfig = {
  "fields": [
    {
      "name": "phone",
      "label": "Número de Telefone (com DDD)",
      "type": "tel",
      "placeholder": "Ex: 71999998888",
      "required": true
    }
  ]
};

/**
 * OTP (One-Time Password) Form (`src/components/Auth.tsx`)
 * For the second step of phone authentication.
 */
export const otpFormConfig: FormConfig = {
    "fields": [
        {
            "name": "otp",
            "label": "Código SMS",
            "type": "text",
            "placeholder": "123456",
            "required": true
        }
    ]
};


/**
 * User Profile Update Form (`src/app/[lang]/profile/page.tsx`)
 */
export const userProfileFormConfig: FormConfig = {
  "fields": [
    {
      "name": "name",
      "label": "Nome de Exibição",
      "type": "text",
      "required": true
    },
    {
      "name": "bio",
      "label": "Sua Bio",
      "type": "textarea",
      "placeholder": "Conte um pouco sobre você para a comunidade..."
    }
  ]
};

/**
 * Dating Onboarding Step 1: Photos (`src/components/DatingOnboarding.tsx`)
 * Note: 'photo' type would map to a custom photo upload component.
 */
export const datingOnboardingStep1Config: FormConfig = {
    "fields": [
        {
            "name": "photos",
            "label": "Escolha suas melhores fotos",
            "type": "photo",
            "required": true
        }
    ]
};

/**
 * Dating Onboarding Step 2: Bio (`src/components/DatingOnboarding.tsx`)
 */
export const datingOnboardingStep2Config: FormConfig = {
    "fields": [
        {
            "name": "datingBio",
            "label": "Escreva uma bio curta",
            "type": "textarea",
            "placeholder": "Amante da cultura baiana, procurando boas conversas...",
            "required": true
        }
    ]
};

/**
 * Dating Onboarding Step 3: Basic Info (`src/components/DatingOnboarding.tsx`)
 */
export const datingOnboardingStep3Config: FormConfig = {
    "fields": [
        {
            "name": "datingUsername",
            "label": "Nome de Usuário para Paquera",
            "type": "text",
            "placeholder": "Ex: axezeiro",
            "required": true,
            "validation": {
                "async": "checkDatingUsernameExists",
                "debounce": 300
            }
        },
        {
            "name": "relationshipStatus",
            "label": "Status de Relacionamento",
            "type": "select",
            "required": true,
            "options": [
                { "label": "Solteiro(a)", "value": "single" },
                { "label": "Divorciado(a)", "value": "divorced" },
                { "label": "Viúvo(a)", "value": "widowed" },
                { "label": "Em um relacionamento aberto", "value": "open_relationship" },
                { "label": "Pai/Mãe solteiro(a)", "value": "single_parent" }
            ]
        },
        {
            "name": "age",
            "label": "Sua idade",
            "type": "number",
            "required": true
        }
    ]
};

/**
 * Dating Onboarding Step 4: Gender/Interest (`src/components/DatingOnboarding.tsx`)
 */
export const datingOnboardingStep4Config: FormConfig = {
    "fields": [
        {
            "name": "gender",
            "label": "Seu Gênero",
            "type": "radio",
            "options": [
                { "label": "Homem", "value": "male" },
                { "label": "Mulher", "value": "female" }
            ]
        },
        {
            "name": "interestedIn",
            "label": "Mostrar perfis de:",
            "type": "radio",
            "options": [
                { "label": "Homens", "value": "male" },
                { "label": "Mulheres", "value": "female" },
                { "label": "Todos", "value": "everyone" }
            ]
        }
    ]
};

/**
 * Dating Onboarding Step 5: Interests (`src/components/DatingOnboarding.tsx`)
 */
export const datingOnboardingStep5Config: FormConfig = {
    "fields": [
        {
            "name": "interests",
            "label": "Selecione Seus Interesses",
            "type": "checkbox",
            "options": [
                { "label": "Praia", "value": "Praia" },
                { "label": "Música ao Vivo", "value": "Música ao Vivo" },
                { "label": "Culinária", "value": "Culinária" },
                { "label": "Arte e Cultura", "value": "Arte e Cultura" },
                { "label": "Dança", "value": "Dança" },
                { "label": "Esportes", "value": "Esportes" },
                { "label": "Trilhas", "value": "Trilhas" },
                { "label": "Fotografia", "value": "Fotografia" },
                { "label": "Cinema", "value": "Cinema" },
                { "label": "Viajar", "value": "Viajar" },
                { "label": "Leitura", "value": "Leitura" },
                { "label": "Tecnologia", "value": "Tecnologia" }
            ]
        }
    ]
};

/**
 * New Product Form (`src/app/[lang]/market/page.tsx`)
 */
export const newProductFormConfig: FormConfig = {
  "fields": [
    {
      "name": "name",
      "label": "Nome do Produto",
      "type": "text",
      "placeholder": "Ex: Bolsa de Palha",
      "required": true
    },
    {
      "name": "price",
      "label": "Preço (R$)",
      "type": "number",
      "placeholder": "Ex: 75.00",
      "required": true
    },
    {
      "name": "description",
      "label": "Breve Descrição",
      "type": "textarea",
      "placeholder": "Bolsa trançada à mão...",
      "required": true
    }
  ]
};

/**
 * Edit Product Form (`src/components/ProductEditForm.tsx`)
 */
export const editProductFormConfig: FormConfig = {
  "fields": [
    {
      "name": "name",
      "label": "Nome do Produto",
      "type": "text",
      "required": true
    },
    {
      "name": "description",
      "label": "Descrição",
      "type": "textarea",
      "required": true
    },
    {
      "name": "price",
      "label": "Preço (R$)",
      "type": "number",
      "required": true
    },
    {
      "name": "category",
      "label": "Categoria",
      "type": "select",
      "required": true,
      "options": [
        { "label": "Acessórios", "value": "Acessórios" },
        { "label": "Instrumentos", "value": "Instrumentos" },
        { "label": "Vestuário", "value": "Vestuário" },
        { "label": "Decoração", "value": "Decoração" }
      ]
    }
  ]
};

/**
 * New Question Form (`src/app/[lang]/forum/page.tsx`)
 */
export const newQuestionFormConfig: FormConfig = {
    "fields": [
        {
            "name": "title",
            "label": "Título da Pergunta",
            "type": "text",
            "placeholder": "Ex: Qual a melhor praia para...",
            "required": true
        },
        {
            "name": "category",
            "label": "Categoria",
            "type": "text",
            "placeholder": "Ex: Dicas Locais, Serviços",
            "required": true
        },
        {
            "name": "content",
            "label": "Detalhes da Pergunta (Opcional)",
            "type": "textarea",
            "placeholder": "Forneça mais detalhes sobre a sua dúvida..."
        }
    ]
};

/**
 * New Answer Form (`src/app/[lang]/forum/[questionId]/page.tsx`)
 */
export const newAnswerFormConfig: FormConfig = {
    "fields": [
        {
            "name": "answerContent",
            "label": "Conteúdo da resposta",
            "type": "textarea",
            "placeholder": "Compartilhe seu conhecimento...",
            "required": true
        }
    ]
};


/**
 * New Report Form (`src/app/[lang]/journalism/page.tsx`)
 */
export const newReportFormConfig: FormConfig = {
    "fields": [
        {
            "name": "content",
            "label": "Reportagem",
            "type": "textarea",
            "placeholder": "Descreva o que está acontecendo...",
            "required": true
        }
    ]
};


/**
 * New Social Post Form (`src/app/[lang]/social/page.tsx`)
 */
export const newSocialPostFormConfig: FormConfig = {
    "fields": [
        {
            "name": "content",
            "label": "No que você está pensando, Bahia?",
            "type": "textarea",
            "placeholder": "No que você está pensando, Bahia?",
            "required": true
        }
    ]
};

/**
 * New Social Comment Form (`src/app/[lang]/social/page.tsx`)
 */
export const newSocialCommentFormConfig: FormConfig = {
    "fields": [
        {
            "name": "commentContent",
            "label": "Adicione um comentário...",
            "type": "textarea",
            "placeholder": "Adicione um comentário...",
            "required": true
        }
    ]
};

/**
 * Promotion Creation Form (`src/app/[lang]/seller/promotions/page.tsx`)
 */
export const newPromotionFormConfig: FormConfig = {
    "fields": [
        {
            "name": "productId",
            "label": "Produto",
            "type": "select",
            "placeholder": "Selecione um produto para promover",
            "required": true
            // Note: Options for this select are populated dynamically from the seller's products.
        },
        {
            "name": "dailyBudget",
            "label": "Orçamento Diário (R$)",
            "type": "number",
            "placeholder": "Ex: 20.00",
            "required": true
        },
        {
            "name": "startDate",
            "label": "Data de Início",
            "type": "date",
            "required": true
        },
        {
            "name": "endDate",
            "label": "Data de Término",
            "type": "date",
            "required": true
        },
        {
            "name": "targetingCategory",
            "label": "Categoria de Interesse (Opcional)",
            "type": "select",
            "placeholder": "Segmentar para um interesse específico",
            "options": [
                { "label": "Nenhuma (Geral)", "value": "null" },
                { "label": "Acessórios", "value": "Acessórios" },
                { "label": "Instrumentos", "value": "Instrumentos" },
                { "label": "Vestuário", "value": "Vestuário" },
                { "label": "Decoração", "value": "Decoração" }
            ]
        }
    ]
};

/**
 * Product Review Form (`src/components/ProductDetailClient.tsx`)
 */
export const newReviewFormConfig: FormConfig = {
    "fields": [
        {
            "name": "rating",
            "label": "Sua nota:",
            "type": "radio", // Would map to a custom star rating component
            "required": true
        },
        {
            "name": "comment",
            "label": "Comentário",
            "type": "textarea",
            "placeholder": "Escreva seu comentário aqui..."
        }
    ]
};

export const SAMPLE_SPECS = {
  petstore: {
    label: "Petstore API (OpenAPI 3.1)",
    spec: `openapi: 3.1.0
info:
  title: Petstore Cloud API
  version: 1.4.0
  description: |
    Interactive OpenAPI 3.1 reference running completely offline in your browser via Scalar.
    Click **Edit Spec** in the top bar to paste or upload your own OpenAPI YAML or JSON document.
servers:
  - url: https://api.petstore.example.invalid/v1
    description: Example REST server
tags:
  - name: Pets
    description: Manage pet inventory and adoption status
  - name: Orders
    description: Store orders and fulfillment tracking
paths:
  /pets:
    get:
      tags: [Pets]
      summary: List all pets
      operationId: listPets
      parameters:
        - name: limit
          in: query
          description: Maximum number of pets to return
          schema:
            type: integer
            minimum: 1
            maximum: 100
            default: 20
        - name: status
          in: query
          schema:
            type: string
            enum: [available, pending, adopted]
      responses:
        "200":
          description: Paginated list of pets
          content:
            application/json:
              schema:
                type: object
                properties:
                  items:
                    type: array
                    items:
                      $ref: "#/components/schemas/Pet"
                  nextCursor:
                    type: string
                    nullable: true
    post:
      tags: [Pets]
      summary: Register a new pet
      operationId: createPet
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/CreatePetRequest"
      responses:
        "201":
          description: Pet created
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Pet"
  /pets/{petId}:
    get:
      tags: [Pets]
      summary: Get pet by ID
      operationId: getPetById
      parameters:
        - name: petId
          in: path
          required: true
          schema:
            type: string
            example: pet_01HZX4
      responses:
        "200":
          description: Pet details
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Pet"
        "404":
          description: Pet not found
  /orders:
    post:
      tags: [Orders]
      summary: Place an adoption order
      operationId: createOrder
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [petId, adopterName]
              properties:
                petId:
                  type: string
                  example: pet_01HZX4
                adopterName:
                  type: string
                  example: Ada Lovelace
                notes:
                  type: string
      responses:
        "201":
          description: Order recorded
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
  schemas:
    Pet:
      type: object
      required: [id, name, species, status]
      properties:
        id:
          type: string
          example: pet_01HZX4
        name:
          type: string
          example: Mochi
        species:
          type: string
          enum: [cat, dog, bird, rabbit]
        status:
          type: string
          enum: [available, pending, adopted]
        ageMonths:
          type: integer
          example: 14
    CreatePetRequest:
      type: object
      required: [name, species]
      properties:
        name:
          type: string
          example: Sora
        species:
          type: string
          enum: [cat, dog, bird, rabbit]
        ageMonths:
          type: integer
          example: 8
`,
  },
  edgeApi: {
    label: "Edge Deployment API (OpenAPI 3.1)",
    spec: `openapi: 3.1.0
info:
  title: Edge Static Bundle API
  version: 2.0.0
  description: Control-plane API specification for managing content-addressed static bundles and worker versions.
servers:
  - url: https://edge.example.invalid/api/v2
paths:
  /bundles:
    get:
      tags: [Bundles]
      summary: List static asset bundles
      responses:
        "200":
          description: Bundle list
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: "#/components/schemas/Bundle"
    post:
      tags: [Bundles]
      summary: Register immutable asset bundle
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [manifestUrl, sha256]
              properties:
                manifestUrl:
                  type: string
                  format: uri
                sha256:
                  type: string
                  pattern: "^[0-9a-f]{64}$"
      responses:
        "201":
          description: Bundle verified and registered
  /deployments/{id}/rollback:
    post:
      tags: [Deployments]
      summary: Roll back deployment to previous version
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        "200":
          description: Rollback complete
components:
  schemas:
    Bundle:
      type: object
      properties:
        id:
          type: string
        fileCount:
          type: integer
          maximum: 512
        totalBytes:
          type: integer
        sha256:
          type: string
`,
  },
  minimal: {
    label: "Minimal Starter (OpenAPI 3.1)",
    spec: `openapi: 3.1.0
info:
  title: My Service API
  version: 1.0.0
  description: Minimal starter OpenAPI 3.1 specification.
paths:
  /health:
    get:
      summary: Service health check
      responses:
        "200":
          description: Healthy
          content:
            application/json:
              schema:
                type: object
                properties:
                  status:
                    type: string
                    example: ok
`,
  },
};

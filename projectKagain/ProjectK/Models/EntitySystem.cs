using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Collections.Generic;

namespace ProjectK.Models
{
    public class EntitySystem
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();

        private string _name = string.Empty;
        public string Name
        {
            get => _name;
            set => _name = value?.Trim() ?? string.Empty;
        }

        private string _type = string.Empty;
        public string Type
        {
            get => _type;
            set
            {
                if (value != "folder" && value != "file")
                    throw new ArgumentException("Type must be either 'folder' or 'file'");
                _type = value;
            }
        }

        [ForeignKey("ParentEntity")]
        public string? Parent { get; set; }

        [Required]
        [ForeignKey("Owner")]
        public string OwnerId { get; set; } = string.Empty;

        private string _path = string.Empty;
        public string Path
        {
            get => _path;
            set => _path = value?.Trim() ?? string.Empty;
        }

        public long? Size { get; set; }

        [Required]
        public bool PublicAccess_IsPublic { get; set; }

        [ForeignKey("PublicAccessRole")]
        public string? PublicAccess_RoleId { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        public virtual EntitySystem? ParentEntity { get; set; }
        public virtual Users? Owner { get; set; }
        public virtual Roles? PublicAccessRole { get; set; }
        public virtual ICollection<SharedAccess> SharedAccesses { get; set; } = new List<SharedAccess>();
    }
}

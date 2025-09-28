using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace ProjectK.Models
{
    public class Roles
    {
        [Key]
        public string Id { get; set; } = Guid.NewGuid().ToString();

        private string _name = string.Empty;
        public string Name
        {
            get => _name;
            set => _name = value?.Trim() ?? string.Empty;
        }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        public virtual ICollection<UserRoles> UserRoles { get; set; } = new List<UserRoles>();
        public virtual ICollection<Permissions> Permissions { get; set; } = new List<Permissions>();
        public virtual ICollection<EntitySystem> PublicEntities { get; set; } = new List<EntitySystem>();
        public virtual ICollection<SharedAccess> SharedAccesses { get; set; } = new List<SharedAccess>();
    }
}
